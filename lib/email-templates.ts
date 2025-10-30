// Email templates for notifications
// In production, use a service like SendGrid, Resend, or Supabase SMTP

interface EmailData {
  to: string
  subject: string
  html: string
  text: string
}

const baseStyle = `
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  color: #333;
  line-height: 1.6;
`

export function welcomeEmail(userName: string, email: string): EmailData {
  return {
    to: email,
    subject: 'Welcome to Afrodite! 🎉',
    html: `
      <div style="${baseStyle}">
        <h1 style="color: #d946ef;">Welcome to Afrodite!</h1>
        <p>Hi ${userName},</p>
        <p>Thank you for joining our community! We're excited to have you here.</p>

        <h2>What's Next?</h2>
        <ul>
          <li>Complete your age verification (required)</li>
          <li>Explore amazing creators</li>
          <li>Subscribe to your favorites</li>
        </ul>

        <p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/explore"
             style="background: linear-gradient(to right, #ec4899, #d946ef); color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Explore Creators
          </a>
        </p>

        <hr style="margin: 32px 0; border: none; border-top: 1px solid #e5e7eb;" />
        <p style="color: #6b7280; font-size: 14px;">
          If you have any questions, feel free to reach out to our support team.
        </p>
      </div>
    `,
    text: `Welcome to Afrodite!\n\nHi ${userName},\n\nThank you for joining our community! We're excited to have you here.\n\nWhat's Next?\n- Complete your age verification (required)\n- Explore amazing creators\n- Subscribe to your favorites`,
  }
}

export function ageVerificationEmail(userName: string, email: string): EmailData {
  return {
    to: email,
    subject: 'Age Verification Confirmed ✓',
    html: `
      <div style="${baseStyle}">
        <h1 style="color: #22c55e;">Age Verification Confirmed</h1>
        <p>Hi ${userName},</p>
        <p>Your age verification has been successfully completed. You now have full access to the platform!</p>

        <p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard"
             style="background: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Go to Dashboard
          </a>
        </p>

        <p style="color: #6b7280; font-size: 14px; margin-top: 32px;">
          Your information is securely stored and encrypted.
        </p>
      </div>
    `,
    text: `Age Verification Confirmed\n\nHi ${userName},\n\nYour age verification has been successfully completed. You now have full access to the platform!`,
  }
}

export function newSubscriberEmail(creatorName: string, email: string, subscriberName: string): EmailData {
  return {
    to: email,
    subject: 'You have a new subscriber! 🎉',
    html: `
      <div style="${baseStyle}">
        <h1 style="color: #d946ef;">New Subscriber!</h1>
        <p>Hi ${creatorName},</p>
        <p><strong>${subscriberName}</strong> just subscribed to your content!</p>

        <p>Keep creating amazing content to keep your subscribers engaged.</p>

        <p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/creator/dashboard"
             style="background: linear-gradient(to right, #ec4899, #d946ef); color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            View Dashboard
          </a>
        </p>
      </div>
    `,
    text: `New Subscriber!\n\nHi ${creatorName},\n\n${subscriberName} just subscribed to your content!`,
  }
}

export function newTipEmail(creatorName: string, email: string, amount: number): EmailData {
  return {
    to: email,
    subject: `You received a €${amount.toFixed(2)} tip! 💰`,
    html: `
      <div style="${baseStyle}">
        <h1 style="color: #22c55e;">New Tip Received!</h1>
        <p>Hi ${creatorName},</p>
        <p>Congratulations! You just received a tip of <strong>€${amount.toFixed(2)}</strong>!</p>

        <p>Your fans love your content. Keep up the great work!</p>

        <p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/creator/dashboard"
             style="background: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            View Earnings
          </a>
        </p>
      </div>
    `,
    text: `New Tip Received!\n\nHi ${creatorName},\n\nCongratulations! You just received a tip of €${amount.toFixed(2)}!`,
  }
}

export function kycApprovedEmail(creatorName: string, email: string): EmailData {
  return {
    to: email,
    subject: 'KYC Verification Approved ✓',
    html: `
      <div style="${baseStyle}">
        <h1 style="color: #22c55e;">KYC Verification Approved!</h1>
        <p>Hi ${creatorName},</p>
        <p>Great news! Your identity verification has been approved.</p>

        <p><strong>You can now:</strong></p>
        <ul>
          <li>Request payouts from your earnings</li>
          <li>Receive monthly recurring payments</li>
          <li>Access all creator features</li>
        </ul>

        <p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/creator/payouts"
             style="background: linear-gradient(to right, #ec4899, #d946ef); color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Request Payout
          </a>
        </p>
      </div>
    `,
    text: `KYC Verification Approved!\n\nHi ${creatorName},\n\nGreat news! Your identity verification has been approved. You can now request payouts from your earnings.`,
  }
}

export function payoutCompletedEmail(creatorName: string, email: string, amount: number): EmailData {
  return {
    to: email,
    subject: `Payout completed - €${amount.toFixed(2)} 💸`,
    html: `
      <div style="${baseStyle}">
        <h1 style="color: #22c55e;">Payout Completed!</h1>
        <p>Hi ${creatorName},</p>
        <p>Your payout of <strong>€${amount.toFixed(2)}</strong> has been successfully processed and sent to your account.</p>

        <p><strong>Transaction Details:</strong></p>
        <ul>
          <li>Amount: €${amount.toFixed(2)}</li>
          <li>Processing time: 3-5 business days</li>
          <li>Method: Bank Transfer</li>
        </ul>

        <p>You should see the funds in your account within 3-5 business days.</p>

        <p style="color: #6b7280; font-size: 14px; margin-top: 32px;">
          If you have any questions about this payout, please contact support.
        </p>
      </div>
    `,
    text: `Payout Completed!\n\nHi ${creatorName},\n\nYour payout of €${amount.toFixed(2)} has been successfully processed and sent to your account.`,
  }
}

export function subscriptionRenewalEmail(userName: string, email: string, creatorName: string, amount: number): EmailData {
  return {
    to: email,
    subject: `Subscription renewed - ${creatorName}`,
    html: `
      <div style="${baseStyle}">
        <h1>Subscription Renewed</h1>
        <p>Hi ${userName},</p>
        <p>Your subscription to <strong>${creatorName}</strong> has been automatically renewed.</p>

        <p><strong>Charge Details:</strong></p>
        <ul>
          <li>Amount: €${amount.toFixed(2)}</li>
          <li>Billing period: 1 month</li>
          <li>Next renewal: ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}</li>
        </ul>

        <p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings"
             style="color: #d946ef; text-decoration: underline;">
            Manage Subscriptions
          </a>
        </p>
      </div>
    `,
    text: `Subscription Renewed\n\nHi ${userName},\n\nYour subscription to ${creatorName} has been automatically renewed for €${amount.toFixed(2)}.`,
  }
}

export function contentReportEmail(adminEmail: string, reportReason: string, reporterName: string): EmailData {
  return {
    to: adminEmail,
    subject: '⚠️ New Content Report',
    html: `
      <div style="${baseStyle}">
        <h1 style="color: #ef4444;">New Content Report</h1>
        <p>A user has reported content that requires moderation review.</p>

        <p><strong>Report Details:</strong></p>
        <ul>
          <li>Reason: ${reportReason}</li>
          <li>Reported by: ${reporterName}</li>
          <li>Time: ${new Date().toLocaleString()}</li>
        </ul>

        <p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/moderation"
             style="background: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Review Report
          </a>
        </p>

        <p style="color: #6b7280; font-size: 14px; margin-top: 32px;">
          Please review this report within 24 hours.
        </p>
      </div>
    `,
    text: `New Content Report\n\nA user has reported content that requires moderation review.\n\nReason: ${reportReason}\nReported by: ${reporterName}`,
  }
}

// Helper function to send emails (integrate with your email service)
export async function sendEmail(emailData: EmailData): Promise<boolean> {
  // In production, integrate with:
  // - SendGrid
  // - Resend
  // - Postmark
  // - Supabase SMTP
  // - AWS SES

  console.log('Email would be sent:', emailData)

  // Example with fetch to an email API:
  /*
  try {
    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: emailData.to }] }],
        from: { email: 'noreply@afrodite.com', name: 'Afrodite' },
        subject: emailData.subject,
        content: [
          { type: 'text/plain', value: emailData.text },
          { type: 'text/html', value: emailData.html },
        ],
      }),
    })

    return response.ok
  } catch (error) {
    console.error('Email send error:', error)
    return false
  }
  */

  return true
}
