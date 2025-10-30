import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

interface SubscribePageProps {
  params: {
    username: string
  }
}

export default async function SubscribePage({ params }: SubscribePageProps) {
  const supabase = createClient()

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get creator profile
  const { data: creator } = await supabase
    .from('creator_profiles')
    .select(`
      *,
      profile:profiles(*)
    `)
    .eq('username', params.username)
    .single()

  if (!creator) {
    notFound()
  }

  // Check if already subscribed
  const { data: existingSub } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('fan_id', user.id)
    .eq('creator_id', creator.id)
    .eq('status', 'active')
    .single()

  if (existingSub) {
    redirect(`/creator/${creator.username}`)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <Avatar className="w-24 h-24 mx-auto mb-4">
            <AvatarImage src={creator.profile?.avatar_url || ''} />
            <AvatarFallback className="text-3xl">
              {creator.display_name?.[0] || creator.username[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-3xl">Subscribe to {creator.display_name || creator.username}</CardTitle>
          <CardDescription>
            Get access to exclusive content and support your favorite creator
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Subscription Benefits */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900 rounded-lg p-6">
              <h3 className="font-semibold mb-4">What you get:</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Access to all subscriber-only posts
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Direct messaging with the creator
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Early access to new content
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Support your favorite creator
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Cancel anytime
                </li>
              </ul>
            </div>

            {/* Pricing */}
            <div className="text-center p-6 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-gray-800 dark:to-gray-800 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Monthly Subscription</p>
              <p className="text-5xl font-bold mb-2">
                {formatCurrency(creator.subscription_price)}
              </p>
              <p className="text-sm text-muted-foreground">per month</p>
            </div>

            {/* Payment Button */}
            <form action="/api/subscribe" method="POST">
              <input type="hidden" name="creatorId" value={creator.id} />
              <Button type="submit" size="lg" className="w-full">
                Continue to Payment
              </Button>
            </form>

            {/* Terms */}
            <div className="text-xs text-center text-muted-foreground space-y-2">
              <p>
                By subscribing, you agree to our{' '}
                <Link href="/terms" className="text-primary hover:underline">
                  Terms of Service
                </Link>
              </p>
              <p>
                Your subscription will automatically renew each month. You can cancel anytime from
                your account settings.
              </p>
              <p>Secure payment processing by CCBill</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
