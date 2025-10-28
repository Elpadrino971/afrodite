'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function BecomeCreatorPage() {
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [subscriptionPrice, setSubscriptionPrice] = useState('9.99')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Validate username
    if (username.length < 3 || username.length > 30) {
      setError('Username must be between 3 and 30 characters')
      setLoading(false)
      return
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Username can only contain letters, numbers, and underscores')
      setLoading(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError('Please sign in first')
      setLoading(false)
      return
    }

    // Check if username is available
    const { data: existingCreator } = await supabase
      .from('creator_profiles')
      .select('username')
      .eq('username', username)
      .single()

    if (existingCreator) {
      setError('Username is already taken')
      setLoading(false)
      return
    }

    // Create creator profile
    const { error: createError } = await supabase
      .from('creator_profiles')
      .insert({
        user_id: user.id,
        username,
        display_name: displayName || username,
        bio,
        subscription_price: parseFloat(subscriptionPrice),
      })

    if (createError) {
      setError(createError.message)
      setLoading(false)
      return
    }

    // Update user role to creator
    await supabase
      .from('profiles')
      .update({ role: 'creator' })
      .eq('id', user.id)

    // Redirect to creator dashboard
    router.push('/creator/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="container mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Become a Creator</CardTitle>
            <CardDescription>
              Set up your creator profile and start earning from your content
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                  {error}
                </div>
              )}

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900 rounded-md p-4">
                <h3 className="font-semibold mb-2">Creator Requirements:</h3>
                <ul className="text-sm space-y-1 text-blue-800 dark:text-blue-200">
                  <li>• Age verified account (18+)</li>
                  <li>• Identity verification (KYC) required for payouts</li>
                  <li>• Agree to Content Creator Terms</li>
                  <li>• Comply with content guidelines</li>
                </ul>
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Username *</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="your_username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  required
                  pattern="[a-zA-Z0-9_]{3,30}"
                />
                <p className="text-xs text-muted-foreground">
                  3-30 characters, letters, numbers, and underscores only
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <Input
                  id="displayName"
                  type="text"
                  placeholder="Your Display Name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <textarea
                  id="bio"
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Tell your fans about yourself..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Monthly Subscription Price (EUR) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="9.99"
                  value={subscriptionPrice}
                  onChange={(e) => setSubscriptionPrice(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  You'll earn 80% of this amount. Can be changed later.
                </p>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900 rounded-md p-4">
                <h3 className="font-semibold mb-2 text-green-800 dark:text-green-200">
                  Your Earnings (80/20 split):
                </h3>
                <div className="text-sm space-y-1 text-green-800 dark:text-green-200">
                  <p>
                    Subscription: €{subscriptionPrice} → You earn: €
                    {(parseFloat(subscriptionPrice || '0') * 0.8).toFixed(2)}
                  </p>
                  <p>Platform fee: €{(parseFloat(subscriptionPrice || '0') * 0.2).toFixed(2)} (20%)</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start space-x-2">
                  <input type="checkbox" id="terms" required className="mt-1" />
                  <label htmlFor="terms" className="text-sm">
                    I agree to the Creator Terms of Service and commit to following platform
                    content guidelines
                  </label>
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Creating Profile...' : 'Create Creator Profile'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
