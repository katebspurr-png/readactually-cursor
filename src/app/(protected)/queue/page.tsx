'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface QueueItem {
  id: string
  reason: string
  position: number
  status: string
  item: {
    id: string
    title: string
    summary: string
    url: string | null
    cluster: string
    tags: string[]
  }
}

export default function QueuePage() {
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  const fetchQueue = async () => {
    const response = await fetch('/api/queue')
    const data = await response.json()
    setQueue(data.queue?.filter((q: QueueItem) => q.status === 'pending') || [])
    setLoading(false)
  }

  const generateQueue = async () => {
    setGenerating(true)
    const response = await fetch('/api/queue', { method: 'POST' })
    const data = await response.json()
    setQueue(data.queue?.filter((q: QueueItem) => q.status === 'pending') || [])
    setGenerating(false)
  }

  const handleAction = async (id: string, status: string) => {
    await fetch(`/api/queue/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    fetchQueue()
  }

  useEffect(() => {
    fetchQueue()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Your Reading Queue</h1>
          <button
            onClick={generateQueue}
            disabled={generating}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
          >
            {generating ? 'Generating...' : 'Refresh Queue'}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading...</div>
        ) : queue.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500 mb-4">No items in your queue.</p>
            <button
              onClick={generateQueue}
              disabled={generating}
              className="text-blue-600 hover:underline"
            >
              Generate your reading queue
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-600 mb-6">
              Here are {queue.length} items picked for you today:
            </p>
            
            {queue.map((item, index) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-200 p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                    {index + 1}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {item.item.url ? (
                        <a
                          href={item.item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-blue-600"
                        >
                          {item.item.title}
                        </a>
                      ) : (
                        item.item.title
                      )}
                    </h3>
                    
                    {item.item.summary && (
                      <p className="text-gray-600 mb-3">{item.item.summary}</p>
                    )}
                    
                    <p className="text-sm text-blue-600 mb-4">
                      💡 {item.reason}
                    </p>
                    
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleAction(item.id, 'read')}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition"
                      >
                        ✓ Mark as Read
                      </button>
                      <button
                        onClick={() => handleAction(item.id, 'skipped')}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition"
                      >
                        Skip
                      </button>
                      <button
                        onClick={() => handleAction(item.id, 'pinned')}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition"
                      >
                        📌 Pin
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="mt-8 text-center">
          <Link href="/library" className="text-blue-600 hover:underline">
            ← Back to Library
          </Link>
        </div>
      </main>
    </div>
  )
}
