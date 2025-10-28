import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 text-center">
        <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
          Afrodite
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
          The premium platform for creators to share exclusive content with their fans
        </p>

        <div className="flex gap-4 justify-center mb-12">
          <Link href="/auth/login">
            <Button size="lg" variant="default">
              Sign In
            </Button>
          </Link>
          <Link href="/auth/register">
            <Button size="lg" variant="outline">
              Become a Creator
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto mt-16">
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-3">For Creators</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Monetize your content with subscriptions, tips, and exclusive sales
            </p>
          </div>
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-3">Secure & Private</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Bank-level encryption and secure payment processing
            </p>
          </div>
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-3">80% Revenue</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Keep 80% of your earnings with transparent payouts
            </p>
          </div>
        </div>

        <div className="mt-16 text-sm text-gray-500">
          <p>18+ Only • Secure Platform • Legal Compliance</p>
        </div>
      </div>
    </main>
  )
}
