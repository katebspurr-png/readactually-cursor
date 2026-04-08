import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateQueue } from '@/lib/openai'

export async function GET() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get today's queue
  const today = new Date().toISOString().split('T')[0]
  
  const { data: queue, error } = await supabase
    .from('queue')
    .select(`
      *,
      item:items(*)
    `)
    .eq('user_id', user.id)
    .gte('generated_at', today)
    .order('position', { ascending: true })

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch queue' }, { status: 500 })
  }

  return NextResponse.json({ queue })
}

export async function POST() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('interests')
    .eq('id', user.id)
    .single()

  // Get recent reads
  const { data: recentReads } = await supabase
    .from('items')
    .select('title, cluster')
    .eq('user_id', user.id)
    .eq('status', 'read')
    .order('read_at', { ascending: false })
    .limit(10)

  // Get unread items
  const { data: unreadItems } = await supabase
    .from('items')
    .select('id, title, cluster, tags, saved_at')
    .eq('user_id', user.id)
    .eq('status', 'unread')

  if (!unreadItems || unreadItems.length === 0) {
    return NextResponse.json({ queue: [], message: 'No unread items' })
  }

  // Generate queue using AI
  const suggestions = await generateQueue(
    profile?.interests || [],
    recentReads || [],
    unreadItems
  )

  // Clear old queue for today
  const today = new Date().toISOString().split('T')[0]
  await supabase
    .from('queue')
    .delete()
    .eq('user_id', user.id)
    .gte('generated_at', today)

  // Insert new queue
  const queueItems = suggestions.slice(0, 5).map((s: { item_id: string; reason: string }, index: number) => ({
    user_id: user.id,
    item_id: s.item_id,
    reason: s.reason,
    position: index + 1,
  }))

  if (queueItems.length === 0) {
    return NextResponse.json({ queue: [], message: 'Could not generate queue' })
  }

  const { data: queue, error } = await supabase
    .from('queue')
    .insert(queueItems)
    .select(`
      *,
      item:items(*)
    `)

  if (error) {
    console.error('Queue error:', error)
    return NextResponse.json({ error: 'Failed to generate queue' }, { status: 500 })
  }

  return NextResponse.json({ queue })
}
