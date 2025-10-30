import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

export default async function PayoutsPage() {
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

  // Get payout transactions
  const { data: payouts } = await supabase
    .from('transactions')
    .select('*')
    .eq('creator_id', creator.id)
    .eq('type', 'payout')
    .order('created_at', { ascending: false })

  // Calculate available balance
  const { data: earnings } = await supabase
    .from('transactions')
    .select('amount, platform_fee')
    .eq('creator_id', creator.id)
    .eq('status', 'completed')
    .in('type', ['subscription', 'tip', 'content_purchase'])

  const totalEarnings = earnings?.reduce(
    (sum, tx) => sum + (tx.amount - tx.platform_fee),
    0
  ) || 0

  const totalPayouts = payouts?.reduce(
    (sum, tx) => sum + (tx.status === 'completed' ? tx.amount : 0),
    0
  ) || 0

  const availableBalance = totalEarnings - totalPayouts

  // Minimum payout threshold
  const MIN_PAYOUT = 50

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
            <Link href="/creator/payouts">
              <Button variant="default">Payouts</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Payouts</h1>
          <p className="text-muted-foreground">Manage your earnings and withdrawals</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Available Balance */}
          <Card>
            <CardHeader>
              <CardTitle>Available Balance</CardTitle>
              <CardDescription>Ready to withdraw</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-green-600 mb-4">
                {formatCurrency(availableBalance)}
              </p>
              {!creator.kyc_verified ? (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900 rounded-md p-3 mb-4">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    Complete KYC verification to request payouts
                  </p>
                </div>
              ) : availableBalance < MIN_PAYOUT ? (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900 rounded-md p-3 mb-4">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Minimum payout: {formatCurrency(MIN_PAYOUT)}
                  </p>
                </div>
              ) : null}
              <Link href={creator.kyc_verified ? '/creator/payouts/request' : '/creator/kyc'}>
                <Button
                  className="w-full"
                  disabled={!creator.kyc_verified || availableBalance < MIN_PAYOUT}
                >
                  {!creator.kyc_verified ? 'Complete KYC First' : 'Request Payout'}
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Total Earnings */}
          <Card>
            <CardHeader>
              <CardTitle>Total Earnings</CardTitle>
              <CardDescription>All-time revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{formatCurrency(creator.total_earnings)}</p>
              <p className="text-sm text-muted-foreground mt-2">
                After platform fee (20%)
              </p>
            </CardContent>
          </Card>

          {/* Total Withdrawn */}
          <Card>
            <CardHeader>
              <CardTitle>Total Withdrawn</CardTitle>
              <CardDescription>Completed payouts</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{formatCurrency(totalPayouts)}</p>
              <p className="text-sm text-muted-foreground mt-2">
                Successfully transferred
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Payout History */}
        <Card>
          <CardHeader>
            <CardTitle>Payout History</CardTitle>
            <CardDescription>Recent withdrawal requests</CardDescription>
          </CardHeader>
          <CardContent>
            {payouts && payouts.length > 0 ? (
              <div className="space-y-3">
                {payouts.map((payout: any) => (
                  <div key={payout.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold">{formatCurrency(payout.amount)}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(payout.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-3 py-1 rounded-full text-sm ${
                          payout.status === 'completed'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : payout.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}
                      >
                        {payout.status}
                      </span>
                      <p className="text-xs text-muted-foreground mt-1">
                        {payout.gateway}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-6xl mb-4">💰</p>
                <p>No payouts yet</p>
                <p className="text-sm mt-2">Request your first payout when you reach {formatCurrency(MIN_PAYOUT)}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Information */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Payout Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex gap-2">
              <span>💡</span>
              <p><strong>Processing Time:</strong> Payouts are processed within 3-5 business days</p>
            </div>
            <div className="flex gap-2">
              <span>📋</span>
              <p><strong>Minimum Payout:</strong> {formatCurrency(MIN_PAYOUT)} minimum withdrawal amount</p>
            </div>
            <div className="flex gap-2">
              <span>💳</span>
              <p><strong>Payment Methods:</strong> Bank transfer (SEPA, ACH), PayPal (coming soon)</p>
            </div>
            <div className="flex gap-2">
              <span>🔐</span>
              <p><strong>KYC Required:</strong> Identity verification must be completed before first payout</p>
            </div>
            <div className="flex gap-2">
              <span>📊</span>
              <p><strong>Tax Reporting:</strong> 1099 forms issued for US creators earning $600+/year</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
