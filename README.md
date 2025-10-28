# Afrodite - Premium Content Platform

A secure, legal, and compliant content subscription platform built with Next.js, Supabase, and modern web technologies.

## Features

- 🔐 Secure authentication with 2FA and magic links
- ✅ Mandatory age verification (18+)
- 💳 Payment processing with adult-content-friendly gateways
- 📊 Creator dashboard with analytics
- 🎨 Responsive design (mobile, tablet, desktop)
- 🛡️ Content moderation and reporting system
- 💰 Subscription and tip-based monetization
- 📹 Media storage with Cloudflare R2

## Tech Stack

- **Frontend**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Media Storage**: Cloudflare R2
- **Payments**: CCBill/Segpay integration
- **Hosting**: Vercel/Render

## Getting Started

1. Clone the repository
2. Copy `.env.example` to `.env.local` and fill in your credentials
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run database migrations (see `/supabase/migrations`)
5. Start the development server:
   ```bash
   npm run dev
   ```

## Legal Compliance

This platform includes:
- Mandatory age verification for all users
- Creator identity verification (KYC)
- Content moderation tools
- Reporting and takedown procedures
- Terms of Service and Privacy Policy enforcement
- GDPR compliance features

## Project Structure

```
afrodite/
├── app/                  # Next.js app router
├── components/           # React components
├── lib/                  # Utility functions
├── types/               # TypeScript types
├── supabase/            # Database schema and migrations
└── public/              # Static assets
```

## License

Proprietary - All rights reserved
