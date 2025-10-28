# Afrodite Platform - Deployment Guide

## Prerequisites

- Node.js 18+ installed
- Supabase account
- Cloudflare R2 account (or alternative S3-compatible storage)
- CCBill or Segpay merchant account
- Domain name
- Vercel account (recommended) or alternative hosting

## Step 1: Environment Setup

1. Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

2. Fill in all required environment variables (see below)

## Step 2: Supabase Setup

### Create Supabase Project

1. Go to https://supabase.com and create a new project
2. Copy your project URL and anon key
3. Add them to `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### Run Database Migrations

1. Install Supabase CLI:
```bash
npm install -g supabase
```

2. Link your project:
```bash
supabase link --project-ref your-project-ref
```

3. Run migrations:
```bash
supabase db push
```

Or manually execute the SQL in `/supabase/migrations/00001_initial_schema.sql` in the Supabase SQL editor.

### Configure Authentication

1. In Supabase dashboard, go to Authentication > Settings
2. Enable Email provider
3. Configure email templates for:
   - Confirmation email
   - Magic link email
   - Password reset
4. Set Site URL to your production domain
5. Add redirect URLs for OAuth callbacks

## Step 3: Cloudflare R2 Setup

### Create R2 Bucket

1. Go to Cloudflare dashboard > R2
2. Create a new bucket (e.g., "afrodite-media")
3. Create API token with read/write permissions
4. Add to `.env.local`:
```
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key
R2_SECRET_ACCESS_KEY=your_secret_key
R2_BUCKET_NAME=afrodite-media
NEXT_PUBLIC_R2_PUBLIC_URL=https://your-bucket.r2.dev
```

### Configure Public Access

1. In R2 bucket settings, enable public access
2. Configure custom domain for public URLs (optional but recommended)

## Step 4: Payment Gateway Setup

### CCBill Integration

1. Sign up for CCBill merchant account at https://ccbill.com
2. Complete merchant verification (can take 1-2 weeks)
3. Get your credentials:
   - Client Account Number
   - Client Subaccount Number
   - FlexForms Name
   - Salt/Secret Key

4. Add to `.env.local`:
```
CCBILL_CLIENT_ACCNUM=your_accnum
CCBILL_CLIENT_SUBACC=your_subacc
CCBILL_FORM_NAME=your_form_name
CCBILL_SALT=your_salt
PAYMENT_WEBHOOK_SECRET=your_webhook_secret
```

### Alternative: Segpay

If using Segpay instead:
1. Sign up at https://segpay.com
2. Get API credentials
3. Update payment integration in `/lib/payments/`

## Step 5: Local Development

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Open http://localhost:3000

## Step 6: Production Deployment

### Option A: Vercel (Recommended)

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Option B: Self-Hosted

1. Build the application:
```bash
npm run build
```

2. Start production server:
```bash
npm start
```

3. Use a process manager like PM2:
```bash
pm2 start npm --name "afrodite" -- start
```

4. Configure Nginx reverse proxy:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

5. Configure SSL with Let's Encrypt:
```bash
certbot --nginx -d yourdomain.com
```

## Step 7: Domain Configuration

### Anonymous Domain Registration

For privacy (as mentioned in specs):

1. Use Njalla or Namecheap with WHOIS privacy
2. Configure DNS records:
   - A record: @ -> your-server-ip
   - CNAME record: www -> @
3. Add domain to hosting provider

### SSL Certificate

Ensure HTTPS is enabled:
- Vercel: Automatic
- Self-hosted: Use Let's Encrypt (Certbot)

## Step 8: Post-Deployment Configuration

### Create Admin Account

1. Register a normal account
2. Manually update in Supabase:
```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'your-admin@email.com';
```

### Configure Payment Webhooks

1. In CCBill dashboard, add webhook URL:
   - `https://yourdomain.com/api/webhooks/ccbill`
2. Test webhook with sample transaction

### Test Age Verification

1. Register test account
2. Complete age verification flow
3. Verify database updates correctly

### Test Content Upload

1. Create creator account
2. Upload test image/video
3. Verify R2 storage works
4. Check public access URLs

## Step 9: Legal Compliance

### Required Legal Pages

Create these pages (not included in code):

1. `/terms` - Terms of Service
2. `/privacy` - Privacy Policy
3. `/dmca` - DMCA Takedown Policy
4. `/2257` - 18 U.S.C. 2257 Compliance
5. `/community-guidelines` - Content Guidelines
6. `/cookie-policy` - Cookie Policy

### GDPR Compliance

1. Implement cookie consent banner
2. Add data export functionality
3. Add account deletion functionality
4. Update privacy policy

### Age Verification

- The current implementation uses date of birth
- For production, consider third-party services:
  - Jumio
  - Onfido
  - Veriff

### Content Moderation

1. Assign moderators
2. Review reports daily
3. Set up automated scanning (optional):
   - AWS Rekognition
   - Microsoft Azure Content Moderator

## Step 10: Monitoring & Maintenance

### Set Up Monitoring

1. **Error Tracking**: Sentry
```bash
npm install @sentry/nextjs
```

2. **Analytics**: Plausible or Fathom (privacy-focused)

3. **Uptime Monitoring**: UptimeRobot or Pingdom

### Backup Strategy

1. Supabase: Automatic daily backups (check plan)
2. R2 Storage: Enable versioning
3. Regular database exports:
```bash
pg_dump -h your-db-host -U postgres -d your-db > backup.sql
```

### Security Best Practices

1. Enable Supabase RLS policies (already in schema)
2. Regular security audits
3. Keep dependencies updated:
```bash
npm audit
npm update
```

4. Rate limiting (add middleware):
```bash
npm install rate-limiter-flexible
```

## Estimated Costs (Monthly)

- **Supabase**: Free tier or $25+ for Pro
- **Cloudflare R2**: $0.015/GB storage + bandwidth
- **Hosting (Vercel)**: Free for hobbyist or $20+ for Pro
- **Domain**: $10-30/year
- **CCBill/Segpay**: Transaction fees (typically 10-15% + $0.30)

## Platform Commission Structure

As per specs: **80/20 split**
- Creator earns: 80%
- Platform earns: 20%

Update in `.env.local`:
```
NEXT_PUBLIC_PLATFORM_COMMISSION=0.20
```

## Support & Troubleshooting

### Common Issues

1. **Supabase connection failed**: Check URL and keys
2. **R2 upload failed**: Verify credentials and bucket permissions
3. **Payment webhook not received**: Check CCBill dashboard settings
4. **Age verification not working**: Check database permissions

### Getting Help

- Check `/app/api` for API routes
- Review Supabase logs for database errors
- Check browser console for client-side errors
- Review server logs for backend errors

## Production Checklist

- [ ] All environment variables configured
- [ ] Database migrations run successfully
- [ ] Age verification tested
- [ ] Payment gateway connected and tested
- [ ] R2 storage working for uploads
- [ ] Admin account created
- [ ] Legal pages created
- [ ] HTTPS enabled
- [ ] Error monitoring set up
- [ ] Backup strategy implemented
- [ ] Content moderation process defined
- [ ] GDPR compliance verified
- [ ] Load testing completed
- [ ] Security audit performed

## Next Steps: Phase 2 Features

After MVP is stable, implement:

1. Live streaming (Agora.io or Mux)
2. FanScenes - Interactive scenarios
3. AI content suggestions
4. Gamification system
5. Referral program
6. Dynamic commission tiers

See original specifications for Phase 2 details.
