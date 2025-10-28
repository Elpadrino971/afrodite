import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

export default async function CreatorDashboardPage() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get creator profile
  const { data: creatorProfile } = await supabase
    .from('creator_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!creatorProfile) {
    redirect('/become-creator')
  }

  // Get stats
  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('creator_id', creatorProfile.id)

  const { data: recentTransactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('creator_id', creatorProfile.id)
    .eq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            Afrodite
          </Link>
          <div className="flex gap-4 items-center">
            <Link href={`/creator/${creatorProfile.username}`}>
              <Button variant="ghost">View Profile</Button>
            </Link>
            <Link href="/creator/content/new">
              <Button>New Post</Button>
            </Link>
            <Link href="/creator/settings">
              <Button variant="ghost">Settings</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Creator Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, @{creatorProfile.username}!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Total Earnings</CardTitle>
              <CardDescription>All-time revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {formatCurrency(creatorProfile.total_earnings)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Subscribers</CardTitle>
              <CardDescription>Active subscriptions</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{creatorProfile.total_subscribers}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Posts</CardTitle>
              <CardDescription>Total content</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{posts?.length || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Income</CardTitle>
              <CardDescription>Estimated per month</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {formatCurrency(
                  creatorProfile.total_subscribers * creatorProfile.subscription_price * 0.8
                )}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest earnings and payouts</CardDescription>
            </CardHeader>
            <CardContent>
              {recentTransactions && recentTransactions.length > 0 ? (
                <div className="space-y-4">
                  {recentTransactions.map((transaction: any) => (
                    <div key={transaction.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-semibold capitalize">{transaction.type.replace('_', ' ')}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(transaction.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">
                          +{formatCurrency(transaction.amount - transaction.platform_fee)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Fee: {formatCurrency(transaction.platform_fee)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No transactions yet</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Manage your content and profile</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/creator/content/new" className="block">
                <Button className="w-full" variant="default">
                  Create New Post
                </Button>
              </Link>
              <Link href="/creator/analytics" className="block">
                <Button className="w-full" variant="outline">
                  View Analytics
                </Button>
              </Link>
              <Link href="/creator/subscribers" className="block">
                <Button className="w-full" variant="outline">
                  Manage Subscribers
                </Button>
              </Link>
              <Link href="/creator/messages" className="block">
                <Button className="w-full" variant="outline">
                  Messages
                </Button>
              </Link>
              {!creatorProfile.kyc_verified && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900 rounded-md p-4 mt-4">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200 mb-2">
                    <strong>Action Required:</strong> Complete KYC verification to receive payouts
                  </p>
                  <Link href="/creator/kyc">
                    <Button size="sm" variant="outline" className="w-full">
                      Complete Verification
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
