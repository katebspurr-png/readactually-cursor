import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/library')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="text-center space-y-8">
          <h1 className="text-5xl font-bold text-gray-900">
            ReadActually
          </h1>
          
          <p className="text-2xl text-gray-600 max-w-2xl mx-auto">
            Save it. Forget it. Find it when you need it.
          </p>

          <p className="text-lg text-gray-500 max-w-xl mx-auto">
            A personal knowledge library that auto-organizes everything you save, 
            helps you find it when you need it, and intelligently surfaces what&apos;s 
            worth reading next.
          </p>

          <div className="flex gap-4 justify-center pt-4">
            <Link
              href="/signup"
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="px-8 py-3 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-lg border border-gray-300 transition"
            >
              Sign In
            </Link>
          </div>
        </div>

        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="text-3xl mb-4">🤖</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Auto-Organization
            </h3>
            <p className="text-gray-600">
              AI tags and summarizes everything you save. No manual work required.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="text-3xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Semantic Search
            </h3>
            <p className="text-gray-600">
              Find what you saved using natural language. &quot;What did I save about pricing?&quot;
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="text-3xl mb-4">📚</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Smart Queue
            </h3>
            <p className="text-gray-600">
              AI picks what you should read next based on your interests and patterns.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
