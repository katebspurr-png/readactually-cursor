'use client'

interface Item {
  id: string
  title: string
  summary: string
  tags: string[]
  cluster: string
  url: string | null
  status: string
  saved_at: string
  source_domain: string | null
}

interface Props {
  item: Item
  onStatusChange: (id: string, status: string) => void
}

export default function ItemCard({ item, onStatusChange }: Props) {
  const formattedDate = new Date(item.saved_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {item.status === 'unread' && (
              <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
            )}
            <h3 className="font-medium text-gray-900 truncate">
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600"
                >
                  {item.title}
                </a>
              ) : (
                item.title
              )}
            </h3>
          </div>

          {item.summary && (
            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
              {item.summary}
            </p>
          )}

          <div className="flex items-center gap-3 text-xs text-gray-500">
            {item.source_domain && <span>{item.source_domain}</span>}
            <span>{formattedDate}</span>
            <span className="px-2 py-0.5 bg-gray-100 rounded">{item.cluster}</span>
          </div>

          {item.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {item.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {item.status === 'unread' && (
            <button
              onClick={() => onStatusChange(item.id, 'read')}
              className="p-2 text-gray-400 hover:text-green-600 transition"
              title="Mark as read"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </button>
          )}
          <button
            onClick={() => onStatusChange(item.id, 'archived')}
            className="p-2 text-gray-400 hover:text-gray-600 transition"
            title="Archive"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
