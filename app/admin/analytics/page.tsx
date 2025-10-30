import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

export default async function AdminAnalyticsPage() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Check if user is admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  // Get platform statistics
  const { count: totalUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })

  const { count: totalCreators } = await supabase
    .from('creator_profiles')
    .select('*', { count: 'exact', head: true })

  const { count: activeSubscriptions } = await supabase
    .from('subscriptions')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'active')

  const { count: totalPosts } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })

  // Get revenue data
  const { data: transactions } = await supabase
    .from('transactions')
    .select('amount, platform_fee, type, created_at')
    .eq('status', 'completed')

  const totalRevenue = transactions?.reduce((sum, tx) => sum + tx.amount, 0) || 0
  const platformRevenue = transactions?.reduce((sum, tx) => sum + tx.platform_fee, 0) || 0
  const creatorEarnings = totalRevenue - platformRevenue

  // Revenue by type
  const revenueByType = transactions?.reduce((acc: any, tx) => {
    acc[tx.type] = (acc[tx.type] || 0) + tx.amount
    return acc
  }, {})

  // Get recent activity
  const { data: recentUsers } = await supabase
    .from('profiles')
    .select('created_at')
    .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())

  const { data: recentCreators } = await supabase
    .from('creator_profiles')
    .select('created_at')
    .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())

  // Top creators by earnings
  const { data: topCreators } = await supabase
    .from('creator_profiles')
    .select('username, display_name, total_earnings, total_subscribers')
    .order('total_earnings', { ascending: false })
    .limit(10)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            Afrodite
          </Link>
          <div className="flex gap-4">
            <Link href="/admin/moderation">
              <Button variant="ghost">Moderation</Button>
            </Link>
            <Link href="/admin/analytics">
              <Button variant="default">Analytics</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Platform Analytics</h1>
          <p className="text-muted-foreground">Overview of platform performance</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalUsers || 0}</p>
              <p className="text-xs text-green-600 mt-1">
                +{recentUsers?.length || 0} this week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Creators
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalCreators || 0}</p>
              <p className="text-xs text-green-600 mt-1">
                +{recentCreators?.length || 0} this week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Subscriptions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{activeSubscriptions || 0}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Monthly recurring
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Content
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalPosts || 0}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Posts created
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Platform Revenue</CardTitle>
              <CardDescription>Total fees collected (20%)</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-green-600">
                {formatCurrency(platformRevenue)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Creator Earnings</CardTitle>
              <CardDescription>Total paid to creators (80%)</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{formatCurrency(creatorEarnings)}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Volume</CardTitle>
              <CardDescription>All transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{formatCurrency(totalRevenue)}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Revenue Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Type</CardTitle>
              <CardDescription>Income sources</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div>
                    <p className="font-semibold">Subscriptions</p>
                    <p className="text-sm text-muted-foreground">Monthly recurring</p>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatCurrency(revenueByType?.subscription || 0)}
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div>
                    <p className="font-semibold">Tips</p>
                    <p className="text-sm text-muted-foreground">One-time payments</p>
                  </div>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(revenueByType?.tip || 0)}
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div>
                    <p className="font-semibold">Content Sales</p>
                    <p className="text-sm text-muted-foreground">PPV purchases</p>
                  </div>
                  <p className="text-2xl font-bold text-purple-600">
                    {formatCurrency(revenueByType?.content_purchase || 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Creators */}
          <Card>
            <CardHeader>
              <CardTitle>Top Earning Creators</CardTitle>
              <CardDescription>By total earnings</CardDescription>
            </CardHeader>
            <CardContent>
              {topCreators && topCreators.length > 0 ? (
                <div className="space-y-3">
                  {topCreators.map((creator: any, index: number) => (
                    <div key={creator.username} className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">@{creator.username}</p>
                        <p className="text-xs text-muted-foreground">
                          {creator.total_subscribers} subscribers
                        </p>
                      </div>
                      <p className="font-bold text-green-600">
                        {formatCurrency(creator.total_earnings)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No data yet</p>
              )}
            </CardContent>
          </Card>

          {/* Platform Health */}
          <Card>
            <CardHeader>
              <CardTitle>Platform Health</CardTitle>
              <CardDescription>Key performance indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Creator to User Ratio</span>
                    <span className="font-bold">
                      {totalUsers && totalCreators
                        ? `${((totalCreators / totalUsers) * 100).toFixed(1)}%`
                        : '0%'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{
                        width: totalUsers && totalCreators
                          ? `${Math.min((totalCreators / totalUsers) * 100, 100)}%`
                          : '0%',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Avg Subs per Creator</span>
                    <span className="font-bold">
                      {totalCreators && activeSubscriptions
                        ? (activeSubscriptions / totalCreators).toFixed(1)
                        : '0'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '60%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Platform Fee Ratio</span>
                    <span className="font-bold">20%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '20%' }} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Admin tools</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <Link href="/admin/moderation">
                <Button variant="outline" className="w-full">
                  Moderation Queue
                </Button>
              </Link>
              <Link href="/admin/users">
                <Button variant="outline" className="w-full">
                  Manage Users
                </Button>
              </Link>
              <Link href="/admin/creators">
                <Button variant="outline" className="w-full">
                  Manage Creators
                </Button>
              </Link>
              <Link href="/admin/transactions">
                <Button variant="outline" className="w-full">
                  View Transactions
                </Button>
              </Link>
              <Link href="/admin/reports">
                <Button variant="outline" className="w-full">
                  Content Reports
                </Button>
              </Link>
              <Link href="/admin/settings">
                <Button variant="outline" className="w-full">
                  Platform Settings
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
