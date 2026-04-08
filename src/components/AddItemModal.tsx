'use client'

import { useState } from 'react'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function AddItemModal({ isOpen, onClose, onSuccess }: Props) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    title: string
    summary: string
    tags: string[]
    cluster: string
  } | null>(null)

  if (!isOpen) return null

  const isUrl = (str: string) => {
    try {
      new URL(str)
      return true
    } catch {
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const body = isUrl(input.trim())
      ? { url: input.trim() }
      : { text: input.trim() }

    const response = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    const data = await response.json()
    setLoading(false)

    if (data.item) {
      setResult(data.item)
    }
  }

  const handleClose = () => {
    setInput('')
    setResult(null)
    onClose()
  }

  const handleDone = () => {
    setInput('')
    setResult(null)
    onSuccess()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6">
        {!result ? (
          <>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Add Item</h2>
            <form onSubmit={handleSubmit}>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste a URL or write some text..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                disabled={loading}
              />
              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Add'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 text-green-600 mb-4">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Added!</span>
            </div>
            
            <h3 className="font-semibold text-gray-900 mb-2">{result.title}</h3>
            
            {result.summary && (
              <p className="text-gray-600 text-sm mb-3">{result.summary}</p>
            )}
            
            {result.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {result.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            
            <p className="text-sm text-gray-500 mb-4">
              Cluster: {result.cluster}
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setResult(null)
                  setInput('')
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Add Another
              </button>
              <button
                onClick={handleDone}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
              >
                Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
