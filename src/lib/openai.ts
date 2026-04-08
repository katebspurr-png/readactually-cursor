import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function generateTagsAndSummary(title: string, content: string) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a content organizer. Given saved content, provide tags, summary, and cluster.
        
Respond in JSON format only:
{
  "tags": ["tag1", "tag2", "tag3"],
  "summary": "1-2 sentence summary",
  "cluster": "Primary topic cluster"
}

Rules:
- tags: 2-3 specific, lowercase tags (e.g., "prompt engineering", "b2b pricing")
- summary: Brief, informative, 1-2 sentences max
- cluster: Single primary category (e.g., "AI", "Marketing", "Philosophy")`
      },
      {
        role: 'user',
        content: `Title: ${title}\n\nContent: ${content.slice(0, 2000)}`
      }
    ],
    temperature: 0.3,
  })

  const text = response.choices[0].message.content || '{}'
  
  try {
    // Remove markdown code blocks if present
    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim()
    return JSON.parse(cleaned)
  } catch {
    return {
      tags: [],
      summary: '',
      cluster: 'Uncategorized'
    }
  }
}

export async function generateEmbedding(text: string) {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text.slice(0, 8000), // Limit input length
  })

  return response.data[0].embedding
}

export async function generateQueue(
  interests: string[],
  recentReads: { title: string; cluster: string }[],
  unreadItems: { id: string; title: string; cluster: string; tags: string[]; saved_at: string }[]
) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a reading assistant for a polymath. Select 5 items for today's reading queue.

Balance:
- Topics they've been engaging with lately
- Topics they've saved but haven't read (gaps)
- Older items that might be forgotten
- Variety across interests

Respond in JSON format only:
[
  {"item_id": "uuid", "reason": "Brief explanation"},
  ...
]`
      },
      {
        role: 'user',
        content: `User interests: ${interests.join(', ')}

Recent reads (last 10): ${JSON.stringify(recentReads.map(r => ({ title: r.title, cluster: r.cluster })))}

Unread items: ${JSON.stringify(unreadItems.map(i => ({ id: i.id, title: i.title, cluster: i.cluster, tags: i.tags, saved_at: i.saved_at })))}`
      }
    ],
    temperature: 0.7,
  })

  const text = response.choices[0].message.content || '[]'
  
  try {
    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim()
    return JSON.parse(cleaned)
  } catch {
    return []
  }
}
