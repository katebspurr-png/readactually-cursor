import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateTagsAndSummary, generateEmbedding } from '@/lib/openai'

// Extract domain from URL
function extractDomain(url: string): string | null {
  try {
    const parsed = new URL(url)
    return parsed.hostname.replace('www.', '')
  } catch {
    return null
  }
}

// Simple content extraction (for MVP, just fetch and parse)
async function extractContent(url: string) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ReadActually/1.0)',
      },
    })
    const html = await response.text()
    
    // Extract title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    const title = titleMatch ? titleMatch[1].trim() : url
    
    // Extract meta description or og:description
    const descMatch = html.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/i) ||
                      html.match(/<meta[^>]*property="og:description"[^>]*content="([^"]+)"/i)
    const content = descMatch ? descMatch[1] : ''
    
    return { title, content }
  } catch {
    return { title: url, content: '' }
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { url, text } = body

  let title: string
  let contentPreview: string
  let sourceDomain: string | null = null

  if (url) {
    // URL-based item
    const extracted = await extractContent(url)
    title = extracted.title
    contentPreview = extracted.content
    sourceDomain = extractDomain(url)
  } else if (text) {
    // Text-based item
    title = text.slice(0, 100) + (text.length > 100 ? '...' : '')
    contentPreview = text
  } else {
    return NextResponse.json({ error: 'URL or text required' }, { status: 400 })
  }

  // Generate AI tags and summary
  const aiResult = await generateTagsAndSummary(title, contentPreview)
  
  // Generate embedding for semantic search
  const embeddingText = `${title} ${aiResult.summary} ${contentPreview}`
  const embedding = await generateEmbedding(embeddingText)

  // Insert item
  const { data: item, error } = await supabase
    .from('items')
    .insert({
      user_id: user.id,
      url: url || null,
      title,
      content_preview: contentPreview.slice(0, 500),
      summary: aiResult.summary,
      tags: aiResult.tags,
      cluster: aiResult.cluster,
      source_domain: sourceDomain,
      embedding,
    })
    .select()
    .single()

  if (error) {
    console.error('Error inserting item:', error)
    return NextResponse.json({ error: 'Failed to save item' }, { status: 500 })
  }

  return NextResponse.json({ item })
}

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const cluster = searchParams.get('cluster')

  let query = supabase
    .from('items')
    .select('*')
    .eq('user_id', user.id)
    .order('saved_at', { ascending: false })

  if (status && status !== 'all') {
    query = query.eq('status', status)
  } else {
    query = query.neq('status', 'archived')
  }

  if (cluster) {
    query = query.eq('cluster', cluster)
  }

  const { data: items, error } = await query

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 })
  }

  return NextResponse.json({ items })
}
