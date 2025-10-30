import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            Afrodite
          </Link>
          <Link href="/">
            <Button variant="ghost">Back to Home</Button>
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>

        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900 rounded-lg p-6 mb-8">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            <strong>⚠️ Important:</strong> This is a placeholder. Before launching in production,
            you MUST have actual Terms of Service drafted by a qualified attorney specializing in
            internet law and adult content platforms.
          </p>
        </div>

        <div className="prose dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-bold mb-4">1. Acceptance of Terms</h2>
            <p>
              By accessing and using Afrodite ("the Platform"), you agree to be bound by these
              Terms of Service. If you do not agree to these terms, you may not use the Platform.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">2. Eligibility</h2>
            <p>
              You must be at least 18 years of age to use this Platform. By using the Platform,
              you represent and warrant that you are at least 18 years old and have the legal
              capacity to enter into this agreement.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">3. Account Registration</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>You must provide accurate, complete information when creating an account</li>
              <li>You are responsible for maintaining the security of your account</li>
              <li>You must verify your age through our verification process</li>
              <li>One person or entity may not maintain more than one account</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">4. Creator Terms</h2>
            <p><strong>4.1 Content Ownership</strong></p>
            <p>You retain ownership of all content you upload to the Platform.</p>

            <p className="mt-4"><strong>4.2 Revenue Sharing</strong></p>
            <p>
              The Platform operates on an 80/20 revenue split, where creators receive 80% of
              subscription fees, tips, and content sales, and the Platform retains 20% as a
              service fee.
            </p>

            <p className="mt-4"><strong>4.3 KYC Requirements</strong></p>
            <p>
              To receive payouts, creators must complete identity verification (KYC) and provide
              required tax information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">5. Prohibited Content</h2>
            <p>The following content is strictly prohibited:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Content involving minors or individuals who appear to be underage</li>
              <li>Non-consensual content or "revenge porn"</li>
              <li>Content depicting illegal activities</li>
              <li>Hate speech or content promoting violence</li>
              <li>Content that infringes on intellectual property rights</li>
              <li>Spam or misleading content</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">6. User Conduct</h2>
            <p>Users agree not to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Harass, threaten, or intimidate other users</li>
              <li>Attempt to scrape or download content without permission</li>
              <li>Share account access with others</li>
              <li>Engage in fraudulent activities</li>
              <li>Violate any applicable laws or regulations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">7. Subscription Terms</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Subscriptions automatically renew monthly</li>
              <li>You may cancel your subscription at any time</li>
              <li>No refunds for partial months</li>
              <li>Creators may change subscription prices with 30 days notice</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">8. Content Moderation</h2>
            <p>
              We reserve the right to remove any content that violates these Terms or our
              Community Guidelines. Repeated violations may result in account suspension or
              termination.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">9. DMCA Compliance</h2>
            <p>
              We respect intellectual property rights. If you believe your copyright has been
              infringed, please contact our DMCA agent at: dmca@afrodite.com
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">10. Limitation of Liability</h2>
            <p>
              The Platform is provided "as is" without warranties of any kind. We are not liable
              for any damages arising from your use of the Platform.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">11. Governing Law</h2>
            <p>
              These Terms are governed by the laws of [Jurisdiction]. Any disputes shall be
              resolved through binding arbitration.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">12. Changes to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. Continued use of the
              Platform after changes constitutes acceptance of the new Terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Contact</h2>
            <p>
              For questions about these Terms, contact us at: legal@afrodite.com
            </p>
          </section>

          <p className="text-sm text-muted-foreground mt-8">
            Last updated: January 2025
          </p>
        </div>
      </main>
    </div>
  )
}
