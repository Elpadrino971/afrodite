import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function PrivacyPage() {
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
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>

        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900 rounded-lg p-6 mb-8">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            <strong>⚠️ Important:</strong> This is a placeholder. Before launching in production,
            you MUST have an actual Privacy Policy drafted by a qualified attorney to ensure
            GDPR compliance and other data protection regulations.
          </p>
        </div>

        <div className="prose dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-bold mb-4">1. Information We Collect</h2>

            <p><strong>1.1 Information You Provide</strong></p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Account information (email, name, date of birth)</li>
              <li>Profile information (bio, photos, preferences)</li>
              <li>Payment information (processed by third-party providers)</li>
              <li>Content you upload to the platform</li>
              <li>Messages and communications</li>
            </ul>

            <p className="mt-4"><strong>1.2 Information Collected Automatically</strong></p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Device information (IP address, browser type, device ID)</li>
              <li>Usage data (pages visited, time spent, interactions)</li>
              <li>Cookies and similar tracking technologies</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">2. How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>To provide and improve our services</li>
              <li>To process transactions and payments</li>
              <li>To communicate with you about your account</li>
              <li>To enforce our Terms of Service</li>
              <li>To comply with legal obligations</li>
              <li>To prevent fraud and ensure platform security</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">3. Age Verification</h2>
            <p>
              We collect and process age verification data to ensure compliance with legal
              requirements. This information is encrypted and stored securely. For enhanced
              verification, we may use third-party identity verification services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">4. Data Sharing</h2>
            <p>We may share your information with:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Payment processors (CCBill, Segpay) for transaction processing</li>
              <li>Cloud storage providers (Cloudflare) for content hosting</li>
              <li>Analytics providers to improve our services</li>
              <li>Law enforcement when required by law</li>
            </ul>
            <p className="mt-4">
              <strong>We do not sell your personal information to third parties.</strong>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">5. Your Rights (GDPR)</h2>
            <p>Under GDPR, you have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Access:</strong> Request a copy of your data</li>
              <li><strong>Rectification:</strong> Correct inaccurate data</li>
              <li><strong>Erasure:</strong> Request deletion of your data</li>
              <li><strong>Portability:</strong> Receive your data in a machine-readable format</li>
              <li><strong>Object:</strong> Object to certain data processing</li>
              <li><strong>Withdraw Consent:</strong> Withdraw consent for data processing</li>
            </ul>
            <p className="mt-4">
              To exercise these rights, contact us at: privacy@afrodite.com
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">6. Data Security</h2>
            <p>We implement industry-standard security measures:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Encryption of data in transit (HTTPS/TLS)</li>
              <li>Encryption of data at rest</li>
              <li>Regular security audits</li>
              <li>Access controls and authentication</li>
              <li>Secure password hashing</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">7. Data Retention</h2>
            <p>We retain your data for as long as:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Your account is active</li>
              <li>Needed to provide services</li>
              <li>Required by law (e.g., tax records: 7 years)</li>
            </ul>
            <p className="mt-4">
              When you delete your account, we permanently delete your data within 30 days,
              except where retention is required by law.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">8. Cookies</h2>
            <p>We use cookies for:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Authentication and security</li>
              <li>User preferences</li>
              <li>Analytics and performance monitoring</li>
            </ul>
            <p className="mt-4">
              You can control cookies through your browser settings. Note that disabling cookies
              may affect platform functionality.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">9. International Data Transfers</h2>
            <p>
              Your data may be transferred to and processed in countries outside your residence.
              We ensure adequate safeguards are in place for such transfers, in compliance with
              GDPR and other applicable laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">10. Children's Privacy</h2>
            <p>
              Our platform is not intended for individuals under 18 years of age. We do not
              knowingly collect information from minors. If we become aware of such collection,
              we will delete the information immediately.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">11. Changes to Privacy Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of
              significant changes via email or platform notification.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">12. Contact Us</h2>
            <p>For privacy-related inquiries:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Email: privacy@afrodite.com</li>
              <li>Data Protection Officer: dpo@afrodite.com</li>
            </ul>
          </section>

          <p className="text-sm text-muted-foreground mt-8">
            Last updated: January 2025
          </p>
        </div>
      </main>
    </div>
  )
}
