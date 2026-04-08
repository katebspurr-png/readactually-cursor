'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

const SUGGESTED_INTERESTS = [
  'AI & Machine Learning',
  'Startups & Entrepreneurship',
  'Product Management',
  'Marketing',
  'Programming',
  'Design',
  'Philosophy',
  'Psychology',
  'Finance & Investing',
  'Health & Fitness',
  'Productivity',
  'Writing',
  'Science',
  'Business Strategy',
  'Leadership',
]

export default function SettingsPage() {
  const [interests, setInterests] = useState<string[]>([])
  const [customInterest, setCustomInterest] = useState('')
  const [readingFrequency, setReadingFrequency] = useState('daily')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('interests, reading_frequency')
          .eq('id', user.id)
          .single()

        if (profile) {
          setInterests(profile.interests || [])
          setReadingFrequency(profile.reading_frequency || 'daily')
        }
      }
      setLoading(false)
    }

    fetchProfile()
  }, [])

  const toggleInterest = (interest: string) => {
    setInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    )
    setSaved(false)
  }

  const addCustomInterest = () => {
    if (customInterest.trim() && !interests.includes(customInterest.trim())) {
      setInterests(prev => [...prev, customInterest.trim()])
      setCustomInterest('')
      setSaved(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user) {
      await supabase
        .from('profiles')
        .update({
          interests,
          reading_frequency: readingFrequency,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
    }

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-8">
          {/* Interests */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Your Interests
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              These help us organize your content and build your reading queue.
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
              {SUGGESTED_INTERESTS.map(interest => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
                    interests.includes(interest)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={customInterest}
                onChange={(e) => setCustomInterest(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustomInterest()}
                placeholder="Add custom interest..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <button
                onClick={addCustomInterest}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition text-sm"
              >
                Add
              </button>
            </div>

            {interests.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 mb-2">Selected ({interests.length}):</p>
                <div className="flex flex-wrap gap-2">
                  {interests.map(interest => (
                    <span
                      key={interest}
                      className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs flex items-center gap-1"
                    >
                      {interest}
                      <button
                        onClick={() => toggleInterest(interest)}
                        className="hover:text-blue-900"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Reading Frequency */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Reading Frequency
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              How often do you want to read from your queue?
            </p>

            <div className="space-y-2">
              {[
                { value: 'daily', label: 'Daily' },
                { value: 'few_times_week', label: 'A few times a week' },
                { value: 'weekly', label: 'Weekly' },
              ].map(option => (
                <label
                  key={option.value}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                    readingFrequency === option.value
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="frequency"
                    value={option.value}
                    checked={readingFrequency === option.value}
                    onChange={(e) => {
                      setReadingFrequency(e.target.value)
                      setSaved(false)
                    }}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-900">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Save Button */}
          <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            {saved && (
              <span className="text-green-600 text-sm">✓ Saved!</span>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
