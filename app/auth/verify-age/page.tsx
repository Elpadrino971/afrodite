'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function VerifyAgePage() {
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [idNumber, setIdNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const calculateAge = (birthDate: string) => {
    const today = new Date()
    const birth = new Date(birthDate)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }

    return age
  }

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Verify age
    const age = calculateAge(dateOfBirth)
    if (age < 18) {
      setError('You must be 18 or older to use this platform')
      setLoading(false)
      return
    }

    // Get current user
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError('Please sign in first')
      setLoading(false)
      return
    }

    // Update profile with age verification
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        age_verified: true,
        age_verified_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    if (updateError) {
      setError('Failed to verify age. Please try again.')
      setLoading(false)
      return
    }

    // Success - redirect to dashboard
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Age Verification Required</CardTitle>
          <CardDescription>
            We need to verify that you are 18 or older to access this platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900 rounded-md">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              <strong>Privacy Notice:</strong> Your personal information is encrypted and
              stored securely. We comply with GDPR and data protection laws.
            </p>
          </div>

          <form onSubmit={handleVerification} className="space-y-4">
            {error && (
              <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="dob">Date of Birth</Label>
              <Input
                id="dob"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="idNumber">Government ID Number (optional)</Label>
              <Input
                id="idNumber"
                type="text"
                placeholder="ID, Passport, or Driver's License"
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                For enhanced verification. This step can be completed later.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900 rounded-md p-3">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>Why we verify:</strong>
                  <br />
                  • Legal compliance with age-restricted content laws
                  <br />
                  • Protect minors from accessing adult content
                  <br />
                  • Ensure safe and legal platform operation
                </p>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify Age'}
            </Button>

            <p className="text-xs text-center text-muted-foreground mt-4">
              By verifying your age, you confirm that all information provided is accurate
              and that you meet the legal age requirement for your jurisdiction.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
