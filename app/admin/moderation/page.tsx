import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function ModerationDashboard() {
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

  // Get pending reports
  const { data: reports } = await supabase
    .from('reports')
    .select(`
      *,
      reporter:profiles!reports_reporter_id_fkey(full_name, email),
      reported_user:profiles!reports_reported_user_id_fkey(full_name, email),
      reported_post:posts(*)
    `)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  // Get recent transactions
  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10)

  // Get stats
  const { count: totalUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })

  const { count: totalCreators } = await supabase
    .from('creator_profiles')
    .select('*', { count: 'exact', head: true })

  const { count: pendingReports } = await supabase
    .from('reports')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending')

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="container mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Moderation Dashboard</h1>
          <p className="text-muted-foreground">Content moderation and platform management</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Total Users</CardTitle>
              <CardDescription>Platform members</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalUsers || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Creators</CardTitle>
              <CardDescription>Active creators</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalCreators || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending Reports</CardTitle>
              <CardDescription>Require review</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-yellow-600">{pendingReports || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Platform Health</CardTitle>
              <CardDescription>Status</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">Good</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Pending Reports</CardTitle>
              <CardDescription>Content and user reports requiring review</CardDescription>
            </CardHeader>
            <CardContent>
              {reports && reports.length > 0 ? (
                <div className="space-y-4">
                  {reports.map((report: any) => (
                    <div key={report.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-red-600">{report.reason}</p>
                          <p className="text-sm text-muted-foreground">
                            Reported by: {report.reporter?.full_name || 'Unknown'}
                          </p>
                        </div>
                        <span className="text-xs bg-yellow-100 dark:bg-yellow-900 px-2 py-1 rounded">
                          Pending
                        </span>
                      </div>
                      {report.description && (
                        <p className="text-sm mb-3">{report.description}</p>
                      )}
                      {report.reported_user && (
                        <p className="text-sm text-muted-foreground">
                          User: {report.reported_user.full_name || report.reported_user.email}
                        </p>
                      )}
                      <div className="flex gap-2 mt-3">
                        <form action={`/admin/moderation/review/${report.id}`} method="POST">
                          <Button size="sm" variant="default">Review</Button>
                        </form>
                        <form action={`/admin/moderation/dismiss/${report.id}`} method="POST">
                          <Button size="sm" variant="outline">Dismiss</Button>
                        </form>
                        <form action={`/admin/moderation/action/${report.id}`} method="POST">
                          <Button size="sm" variant="destructive">Take Action</Button>
                        </form>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No pending reports</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest platform transactions</CardDescription>
            </CardHeader>
            <CardContent>
              {transactions && transactions.length > 0 ? (
                <div className="space-y-3">
                  {transactions.map((transaction: any) => (
                    <div key={transaction.id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-semibold capitalize">
                          {transaction.type.replace('_', ' ')}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(transaction.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">€{transaction.amount.toFixed(2)}</p>
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                          transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {transaction.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No recent transactions</p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Moderation Actions</CardTitle>
            <CardDescription>Available administrative actions</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline">Review Content</Button>
            <Button variant="outline">Manage Users</Button>
            <Button variant="outline">Suspend Accounts</Button>
            <Button variant="outline">View Logs</Button>
            <Button variant="outline">Payment Disputes</Button>
            <Button variant="outline">KYC Verifications</Button>
            <Button variant="outline">Platform Settings</Button>
            <Button variant="outline">Export Reports</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
