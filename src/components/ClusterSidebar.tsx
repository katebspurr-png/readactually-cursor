'use client'

interface Props {
  clusters: { name: string; count: number }[]
  selectedCluster: string | null
  onSelectCluster: (cluster: string | null) => void
}

export default function ClusterSidebar({
  clusters,
  selectedCluster,
  onSelectCluster,
}: Props) {
  const totalCount = clusters.reduce((sum, c) => sum + c.count, 0)

  return (
    <aside className="w-64 flex-shrink-0">
      <nav className="bg-white rounded-lg border border-gray-200 p-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Topics
        </h2>
        
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => onSelectCluster(null)}
              className={`w-full text-left px-3 py-2 rounded-lg transition flex items-center justify-between ${
                selectedCluster === null
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span>All</span>
              <span className="text-sm text-gray-500">{totalCount}</span>
            </button>
          </li>
          
          {clusters.map(cluster => (
            <li key={cluster.name}>
              <button
                onClick={() => onSelectCluster(cluster.name)}
                className={`w-full text-left px-3 py-2 rounded-lg transition flex items-center justify-between ${
                  selectedCluster === cluster.name
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className="truncate">{cluster.name}</span>
                <span className="text-sm text-gray-500">{cluster.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
