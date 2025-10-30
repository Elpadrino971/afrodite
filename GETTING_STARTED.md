# Getting Started with Afrodite

Quick start guide to get your Afrodite platform up and running.

## Prerequisites

- Node.js 18+ installed
- Git installed
- A code editor (VS Code recommended)

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Next.js 14
- Supabase client
- Tailwind CSS
- UI components (Radix UI)
- TypeScript

## Step 2: Set Up Supabase

### Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose a name, database password, and region
4. Wait for project to initialize (~2 minutes)

### Get Your Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following:
   - Project URL
   - `anon` public key
   - `service_role` secret key (keep this secret!)

### Configure Environment Variables

1. Copy the example environment file:
```bash
cp .env.example .env.local
```

2. Edit `.env.local` and add your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### Run Database Migrations

Option A - Using Supabase CLI (Recommended):
```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

Option B - Manual SQL Execution:
1. Go to Supabase Dashboard → SQL Editor
2. Copy the contents of `/supabase/migrations/00001_initial_schema.sql`
3. Paste and run in SQL Editor
4. Repeat for `/supabase/migrations/00002_functions.sql`

## Step 3: Configure Cloudflare R2 (Optional for Development)

For local development, you can skip this step. File uploads will fail but everything else will work.

For production:

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to R2
3. Create a new bucket (e.g., "afrodite-media")
4. Create API token with read/write permissions
5. Add to `.env.local`:
```env
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key
R2_SECRET_ACCESS_KEY=your_secret
R2_BUCKET_NAME=afrodite-media
NEXT_PUBLIC_R2_PUBLIC_URL=https://your-bucket-url
```

## Step 4: Start Development Server

```bash
npm run dev
```

Your app will be available at [http://localhost:3000](http://localhost:3000)

## Step 5: Create Your First Account

1. Open [http://localhost:3000](http://localhost:3000)
2. Click "Sign Up"
3. Fill in the registration form
4. Check your email for verification link
5. Complete age verification

## Step 6: Create an Admin Account

To access the moderation dashboard:

1. Register a normal account
2. Go to Supabase Dashboard → Table Editor
3. Open the `profiles` table
4. Find your account and edit the `role` column to `admin`
5. Now you can access `/admin/moderation`

## Step 7: Become a Creator

1. Sign in to your account
2. Click "Become a Creator"
3. Fill in your creator profile:
   - Username (unique)
   - Display name
   - Bio
   - Subscription price
4. Submit and you'll be redirected to the creator dashboard

## Quick Test Checklist

Test these features to ensure everything works:

- [ ] User registration and login
- [ ] Age verification flow
- [ ] Creator profile creation
- [ ] Browse creators on `/explore`
- [ ] View a creator profile
- [ ] Settings page
- [ ] Admin moderation dashboard (with admin account)

## Common Issues

### "Supabase connection failed"
- Double-check your credentials in `.env.local`
- Ensure no extra spaces in the environment variables
- Restart the dev server after changing `.env.local`

### "Migration failed"
- Ensure you have the correct project permissions
- Check Supabase logs for specific error messages
- Try running migrations manually via SQL Editor

### "Upload failed"
- R2 is not configured (optional for development)
- Check R2 credentials if configured
- Verify bucket permissions

### "Age verification not updating"
- Check Supabase RLS policies are enabled
- Verify user ID matches in database

## Next Steps

### For Development

1. **Customize Styling**: Edit `app/globals.css` and `tailwind.config.ts`
2. **Add Features**: Use existing pages as templates
3. **Test Payment Flow**: Set up CCBill test account (see DEPLOYMENT.md)

### For Production

Before deploying to production, you MUST:

1. ✅ Set up proper age verification (ID verification service)
2. ✅ Configure payment gateway (CCBill/Segpay)
3. ✅ Get legal documents reviewed by attorney
4. ✅ Set up proper monitoring (Sentry, etc.)
5. ✅ Enable SSL/HTTPS
6. ✅ Configure CORS and security headers
7. ✅ Set up backups
8. ✅ Complete KYC for creator payouts

See **DEPLOYMENT.md** for full production deployment guide.

## Project Structure

```
afrodite/
├── app/                    # Next.js app pages
│   ├── auth/              # Authentication pages
│   ├── creator/           # Creator pages
│   ├── admin/             # Admin pages
│   ├── api/               # API routes
│   └── ...
├── components/            # React components
│   ├── ui/               # Base UI components
│   └── ...
├── lib/                   # Utility libraries
│   ├── supabase/         # Supabase clients
│   ├── payments/         # Payment integration
│   └── ...
├── supabase/             # Database migrations
│   └── migrations/
└── types/                # TypeScript types
```

## Available Scripts

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Type checking
npm run type-check

# Linting
npm run lint
```

## Development Tips

1. **Hot Reload**: The dev server auto-reloads on file changes
2. **TypeScript**: Use TypeScript for type safety
3. **Database Types**: Supabase can generate types from your schema
4. **Component Library**: Use Radix UI components in `/components/ui`
5. **Styling**: Use Tailwind classes for styling

## Getting Help

- **Documentation**: Check DEPLOYMENT.md and ARCHITECTURE.md
- **Legal Questions**: See LEGAL_COMPLIANCE.md
- **Supabase Issues**: Check [Supabase Docs](https://supabase.com/docs)
- **Next.js Issues**: Check [Next.js Docs](https://nextjs.org/docs)

## Important Reminders

⚠️ **Legal Compliance**: This platform handles adult content. Ensure you:
- Have proper legal documentation
- Implement robust age verification
- Comply with all applicable laws
- Have proper content moderation

⚠️ **Security**:
- Never commit `.env.local` to git
- Keep service role key secret
- Enable RLS policies in Supabase
- Use HTTPS in production

⚠️ **Testing**:
- Test all features thoroughly before launch
- Have a staging environment
- Test payment flows with test accounts
- Verify age verification works correctly

## Ready to Deploy?

Once local development is working, follow the comprehensive deployment guide in **DEPLOYMENT.md**.

Good luck with your platform! 🚀
