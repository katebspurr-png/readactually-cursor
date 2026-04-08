'use client'

import { useState, useEffect } from 'react'
import AddItemModal from '@/components/AddItemModal'
import ItemCard from '@/components/ItemCard'
import ClusterSidebar from '@/components/ClusterSidebar'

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

export default function LibraryPage() {
  const [items, setItems] = useState<Item[]>([])
  const [clusters, setClusters] = useState<{ name: string; count: number }[]>([])
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Item[] | null>(null)
  const [searching, setSearching] = useState(false)

  const fetchItems = async () => {
    const params = new URLSearchParams()
    if (selectedCluster) {
      params.set('cluster', selectedCluster)
    }

    const response = await fetch(`/api/items?${params}`)
    const data = await response.json()
    
    const fetchedItems = data.items || []
    setItems(fetchedItems)

    // Calculate clusters from ALL items (not filtered)
    if (!selectedCluster) {
      const clusterCounts = fetchedItems.reduce((acc: Record<string, number>, item: Item) => {
        if (item.cluster) {
          acc[item.cluster] = (acc[item.cluster] || 0) + 1
        }
        return acc
      }, {})

      setClusters(
        Object.entries(clusterCounts)
          .map(([name, count]) => ({ name, count: count as number }))
          .sort((a, b) => b.count - a.count)
      )
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchItems()
  }, [selectedCluster])

  const handleItemAdded = () => {
    setIsAddModalOpen(false)
    fetchItems()
  }

  const handleStatusChange = async (id: string, status: string) => {
    await fetch(`/api/items/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    fetchItems()
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) {
      setSearchResults(null)
      return
    }

    setSearching(true)
    const response = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: searchQuery }),
    })
    const data = await response.json()
    setSearchResults(data.items || [])
    setSearching(false)
  }

  const clearSearch = () => {
    setSearchQuery('')
    setSearchResults(null)
  }

  const displayItems = searchResults || items

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-900">Library</h1>
          
          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your library..."
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <svg
                className="absolute left-3 top-2.5 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              {searchResults && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>
          </form>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
          >
            + Add Item
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
        {/* Sidebar */}
        <ClusterSidebar
          clusters={clusters}
          selectedCluster={selectedCluster}
          onSelectCluster={setSelectedCluster}
        />

        {/* Main content */}
        <main className="flex-1">
          {searching && (
            <div className="text-center py-4 text-gray-500">Searching...</div>
          )}
          
          {searchResults && (
            <div className="mb-4 text-sm text-gray-600">
              Found {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for &quot;{searchQuery}&quot;
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-gray-500">Loading...</div>
          ) : displayItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">
                {searchResults ? 'No results found.' : 'No items yet.'}
              </p>
              {!searchResults && (
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="text-blue-600 hover:underline"
                >
                  Add your first item
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {displayItems.map(item => (
                <ItemCard
                  key={item.id}
                  item={item}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <AddItemModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleItemAdded}
      />
    </div>
  )
}
