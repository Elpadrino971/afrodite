import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

export default async function CreatorAnalyticsPage() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get creator profile
  const { data: creator } = await supabase
    .from('creator_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!creator) {
    redirect('/become-creator')
  }

  // Get revenue data for last 30 days
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const { data: recentTransactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('creator_id', creator.id)
    .eq('status', 'completed')
    .gte('created_at', thirtyDaysAgo.toISOString())
    .order('created_at', { ascending: true })

  // Calculate revenue by type
  const revenueByType = recentTransactions?.reduce((acc: any, tx: any) => {
    const creatorEarnings = tx.amount - tx.platform_fee
    acc[tx.type] = (acc[tx.type] || 0) + creatorEarnings
    return acc
  }, {})

  const totalRecentRevenue = recentTransactions?.reduce(
    (sum: number, tx: any) => sum + (tx.amount - tx.platform_fee),
    0
  ) || 0

  // Get subscriber growth data
  const { data: subscriptions } = await supabase
    .from('subscriptions')
    .select('created_at, status')
    .eq('creator_id', creator.id)
    .order('created_at', { ascending: true })

  // Get post engagement
  const { data: posts } = await supabase
    .from('posts')
    .select('id, likes_count, comments_count, created_at')
    .eq('creator_id', creator.id)

  const totalEngagement = posts?.reduce(
    (sum: number, post: any) => sum + post.likes_count + post.comments_count,
    0
  ) || 0

  const avgEngagement = posts?.length ? (totalEngagement / posts.length).toFixed(1) : 0

  // Get top performing posts
  const topPosts = posts?.sort((a: any, b: any) =>
    (b.likes_count + b.comments_count) - (a.likes_count + a.comments_count)
  ).slice(0, 5)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            Afrodite
          </Link>
          <div className="flex gap-4">
            <Link href="/creator/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link href="/creator/analytics">
              <Button variant="default">Analytics</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Analytics</h1>
          <p className="text-muted-foreground">Insights about your performance</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Revenue (30 days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{formatCurrency(totalRecentRevenue)}</p>
              <p className="text-xs text-green-600 mt-1">Your earnings (80%)</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Subscribers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{creator.total_subscribers}</p>
              <p className="text-xs text-muted-foreground mt-1">Active subscriptions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Posts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{posts?.length || 0}</p>
              <p className="text-xs text-muted-foreground mt-1">All-time content</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Avg. Engagement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{avgEngagement}</p>
              <p className="text-xs text-muted-foreground mt-1">Likes + comments per post</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Revenue Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue Breakdown (30 days)</CardTitle>
              <CardDescription>Your earnings by source</CardDescription>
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

          {/* Top Posts */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Posts</CardTitle>
              <CardDescription>Most engaging content</CardDescription>
            </CardHeader>
            <CardContent>
              {topPosts && topPosts.length > 0 ? (
                <div className="space-y-3">
                  {topPosts.map((post: any, index: number) => (
                    <div key={post.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">
                          Post from {new Date(post.created_at).toLocaleDateString()}
                        </p>
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span>❤️ {post.likes_count} likes</span>
                          <span>💬 {post.comments_count} comments</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No posts yet</p>
              )}
            </CardContent>
          </Card>

          {/* Subscriber Growth */}
          <Card>
            <CardHeader>
              <CardTitle>Subscriber Stats</CardTitle>
              <CardDescription>Subscription overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Active Subscriptions</span>
                    <span className="font-bold">{creator.total_subscribers}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(creator.total_subscribers * creator.subscription_price * 0.8)}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-sm text-muted-foreground">Lifetime Earnings</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(creator.total_earnings)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Growth Tips */}
          <Card>
            <CardHeader>
              <CardTitle>Growth Recommendations</CardTitle>
              <CardDescription>Tips to increase your earnings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <span className="text-2xl">💡</span>
                  <div>
                    <p className="font-semibold text-sm">Post consistently</p>
                    <p className="text-xs text-muted-foreground">
                      Creators who post 3-5 times per week have 40% more engagement
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <span className="text-2xl">🎯</span>
                  <div>
                    <p className="font-semibold text-sm">Engage with fans</p>
                    <p className="text-xs text-muted-foreground">
                      Reply to comments and DMs to build stronger connections
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <span className="text-2xl">📢</span>
                  <div>
                    <p className="font-semibold text-sm">Promote your profile</p>
                    <p className="text-xs text-muted-foreground">
                      Share your Afrodite link on social media to reach more fans
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
