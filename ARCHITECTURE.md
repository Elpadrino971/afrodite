# Afrodite Platform Architecture

## Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + custom components
- **State Management**: React hooks + Supabase real-time
- **Forms**: React Hook Form (recommended to add)
- **Validation**: Zod

### Backend
- **Framework**: Next.js API Routes / Server Actions
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **File Storage**: Cloudflare R2 (S3-compatible)
- **Payments**: CCBill / Segpay
- **Email**: Supabase SMTP (or SendGrid/Resend)

### Infrastructure
- **Hosting**: Vercel (recommended) or self-hosted
- **Database**: Supabase (managed PostgreSQL)
- **CDN**: Cloudflare R2 + CDN
- **Monitoring**: Sentry (recommended)
- **Analytics**: Plausible (recommended)

## Project Structure

```
afrodite/
├── app/                          # Next.js App Router
│   ├── (auth)/                  # Auth route group
│   │   ├── login/
│   │   ├── register/
│   │   ├── verify-age/
│   │   └── callback/
│   ├── dashboard/               # Fan dashboard
│   ├── creator/                 # Creator pages
│   │   ├── dashboard/
│   │   ├── content/
│   │   ├── subscribers/
│   │   └── settings/
│   ├── admin/                   # Admin pages
│   │   └── moderation/
│   ├── become-creator/          # Creator onboarding
│   ├── api/                     # API routes
│   │   ├── webhooks/
│   │   ├── upload/
│   │   └── payments/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/                  # React components
│   ├── ui/                     # Base UI components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   └── ...
│   ├── creator/                # Creator-specific components
│   ├── fan/                    # Fan-specific components
│   └── shared/                 # Shared components
│
├── lib/                        # Utility libraries
│   ├── supabase/
│   │   ├── client.ts           # Client-side Supabase
│   │   └── server.ts           # Server-side Supabase
│   ├── payments/
│   │   ├── ccbill.ts
│   │   └── segpay.ts
│   ├── r2-storage.ts           # Cloudflare R2
│   └── utils.ts                # Helper functions
│
├── types/                      # TypeScript types
│   └── database.types.ts       # Supabase generated types
│
├── supabase/                   # Supabase configuration
│   └── migrations/             # Database migrations
│       └── 00001_initial_schema.sql
│
├── public/                     # Static assets
│
└── Configuration files
    ├── package.json
    ├── tsconfig.json
    ├── tailwind.config.ts
    ├── next.config.js
    └── .env.example
```

## Database Schema

### Core Tables

#### `profiles`
- Extends `auth.users`
- Stores user profile information
- Fields: full_name, avatar_url, role, age_verified

#### `creator_profiles`
- Creator-specific data
- Fields: username, bio, subscription_price, KYC status
- One-to-one with profiles (where role = 'creator')

#### `subscriptions`
- Fan subscriptions to creators
- Fields: fan_id, creator_id, status, dates, amount
- Recurring billing managed via payment gateway

#### `posts`
- Creator content posts
- Fields: title, description, content_type, is_locked, price
- Related to `media` table for files

#### `media`
- Actual media files (images/videos)
- Fields: url, thumbnail_url, size, duration
- Stored in Cloudflare R2

#### `transactions`
- All financial transactions
- Fields: type (subscription/tip/purchase), amount, platform_fee, status
- Connected to payment gateway

#### `reports`
- Content and user reports
- Fields: reason, status, reviewed_by
- For moderation workflow

### Supporting Tables

- `likes` - Post likes
- `comments` - Post comments
- `tips` - Creator tips
- `content_purchases` - PPV content purchases
- `messages` - Direct messages (DMs)

## Authentication Flow

```
1. User Registration
   ↓
2. Email Verification (Supabase)
   ↓
3. Age Verification (DOB + optional ID)
   ↓
4. Dashboard Access Granted
```

### Creator Flow

```
1. Authenticated User
   ↓
2. Become Creator Form
   ↓
3. Profile Creation (username, bio, price)
   ↓
4. KYC Verification (for payouts)
   ↓
5. Creator Dashboard Access
```

## Payment Flow

### Subscription Purchase

```
1. Fan clicks "Subscribe" on creator profile
   ↓
2. Redirect to CCBill/Segpay payment page
   ↓
3. Payment processed by gateway
   ↓
4. Webhook received by platform
   ↓
5. Subscription created in database
   ↓
6. Creator notified
   ↓
7. Fan gains access to content
```

### Revenue Split

```
Transaction: €10.00 subscription
├─ Platform Fee (20%): €2.00
└─ Creator Earnings (80%): €8.00
```

## Content Upload Flow

```
1. Creator creates new post
   ↓
2. Upload media files (images/videos)
   ↓
3. Files sent to Cloudflare R2
   ↓
4. R2 returns public URLs
   ↓
5. Post created in database with media URLs
   ↓
6. Post appears in creator's feed
   ↓
7. Subscribers notified (optional)
```

## Security Architecture

### Row Level Security (RLS)

Implemented in Supabase for all tables:

```sql
-- Example: Posts policy
CREATE POLICY "Users can view posts"
  ON posts FOR SELECT
  USING (
    -- Public posts OR
    -- User is subscribed OR
    -- User is the creator
  );
```

### Authentication

- JWT tokens managed by Supabase
- Secure HTTP-only cookies
- CSRF protection
- Rate limiting (recommended to add)

### Data Protection

- Encryption at rest (Supabase)
- Encryption in transit (HTTPS)
- Secure password hashing (bcrypt via Supabase)
- Age verification records encrypted

## Content Moderation System

### Automated Checks

1. **File Type Validation**: Only allow images/videos
2. **File Size Limits**: Max 100MB per file
3. **Virus Scanning**: Recommended (ClamAV)
4. **NSFW Detection**: Optional (AWS Rekognition)

### Manual Moderation

1. User reports content/user
2. Report created in database
3. Admin reviews in moderation dashboard
4. Action taken:
   - Approve (dismiss report)
   - Remove content
   - Warn user
   - Suspend user
   - Ban user

### Moderation Queue

```
Priority Queue:
1. Illegal content reports (CSAM, etc.)
2. Multiple reports on same content
3. New creator's first posts
4. Single reports
```

## API Architecture

### API Routes

```
/api/webhooks/ccbill          - Payment gateway webhooks
/api/webhooks/segpay           - Alternative payment webhooks
/api/upload                    - Media upload endpoint
/api/subscribe                 - Subscription creation
/api/tip                       - Send tip to creator
/api/report                    - Report content/user
```

### Server Actions

Next.js Server Actions for:
- Profile updates
- Post creation
- Content deletion
- Settings changes

## Real-time Features

Using Supabase Realtime:

1. **New messages**: Instant DM delivery
2. **New subscribers**: Creator notifications
3. **Tips received**: Real-time updates
4. **Post likes/comments**: Live counters

## Performance Optimizations

### Caching Strategy

1. **Static Pages**: Home, legal pages (ISR)
2. **Creator Profiles**: ISR with revalidation
3. **Post Feed**: Client-side pagination
4. **CDN**: Cloudflare for media files

### Database Optimizations

- Indexes on frequently queried fields ✅
- Connection pooling via Supabase ✅
- Prepared statements ✅
- Efficient RLS policies ✅

### Image/Video Optimization

- Lazy loading for images
- Video thumbnails
- Adaptive bitrate streaming (Phase 2)
- Compression before upload

## Scalability Considerations

### Current Architecture (MVP)

Handles:
- 1,000-10,000 users
- 100-1,000 creators
- Basic traffic loads

### Scaling Path

**Phase 1: Vertical Scaling**
- Upgrade Supabase plan
- Add more R2 storage
- Increase Vercel plan

**Phase 2: Horizontal Scaling**
- Multiple API servers
- Database read replicas
- Separate media processing service
- Redis for caching

**Phase 3: Microservices** (if needed)
- Separate payment service
- Separate media service
- Message queue (RabbitMQ/Redis)
- Load balancer

## Monitoring & Observability

### Key Metrics to Track

1. **Business Metrics**:
   - New signups/day
   - Subscription conversion rate
   - Creator earnings
   - Chargeback rate
   - Active subscribers

2. **Technical Metrics**:
   - API response times
   - Database query performance
   - Error rates
   - Uptime
   - CDN hit rate

3. **Security Metrics**:
   - Failed login attempts
   - Reported content count
   - Banned users/day
   - Payment fraud attempts

### Recommended Tools

- **Errors**: Sentry
- **Performance**: Vercel Analytics
- **Uptime**: UptimeRobot
- **Logs**: Supabase logs + CloudWatch

## Disaster Recovery

### Backup Strategy

1. **Database**: Supabase automatic backups (daily)
2. **Media Files**: R2 versioning enabled
3. **Code**: Git repository (GitHub)

### Recovery Plan

1. Database: Restore from Supabase backup
2. Media: Restore from R2 versioning
3. App: Redeploy from Git

**RTO (Recovery Time Objective)**: < 4 hours
**RPO (Recovery Point Objective)**: < 24 hours

## Development Workflow

### Local Development

```bash
# 1. Clone repository
git clone https://github.com/youruser/afrodite.git

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env.local
# Fill in Supabase credentials

# 4. Run migrations
supabase db push

# 5. Start dev server
npm run dev
```

### Testing

Recommended to add:
- Unit tests: Jest + React Testing Library
- E2E tests: Playwright
- API tests: Supertest

### CI/CD Pipeline

Recommended setup:
```yaml
# .github/workflows/deploy.yml
on: push to main
  → Run tests
  → Build
  → Deploy to Vercel
  → Run smoke tests
```

## Phase 2 Architecture Additions

### Live Streaming

- **Service**: Agora.io or Mux
- **Features**:
  - Creator broadcasts live
  - Fans watch and tip in real-time
  - Interactive actions (on-screen tips)

### FanScenes (Interactive Scenarios)

```
Creator creates scenario tree:
Scene 1: Introduction
  ├─ Choice A → Scene 2A (€5)
  └─ Choice B → Scene 2B (€5)
```

### AI Features

- Content suggestions
- Auto-reply to messages
- Performance analytics
- Revenue optimization

## Security Checklist

- [x] HTTPS enforced
- [x] SQL injection prevention (Supabase RLS)
- [x] XSS prevention (React escaping)
- [x] CSRF protection
- [x] Rate limiting (recommended)
- [x] Input validation (Zod)
- [x] Authentication (Supabase)
- [x] Authorization (RLS policies)
- [x] Secure file uploads
- [x] Age verification
- [x] KYC for creators

## Compliance Integration

### GDPR Tools

- Data export: `/api/user/export`
- Account deletion: `/api/user/delete`
- Cookie consent: Cookie banner component

### Age Verification

- Current: DOB verification
- Production: ID verification service integration

### Content Moderation

- Admin dashboard: `/admin/moderation`
- Report system: Built-in
- Automated scanning: To be added

## Cost Optimization

### Free Tier Usage

- Vercel: Free for hobby projects
- Supabase: Free up to 500MB database
- Cloudflare R2: Free up to 10GB

### Estimated Costs (1000 users)

- Supabase: $25/month (Pro plan)
- R2 Storage: ~$5/month (50GB)
- Vercel: $20/month (if needed)
- Domain: $1-2/month
- **Total**: ~$50/month

### Revenue Breakeven

With 20% commission:
- Need €250 in monthly subscriptions
- Or ~25 subscribers at €10/month
- Or ~5 active creators with small fanbases

## Future Enhancements

1. **Mobile Apps**: React Native
2. **Live Streaming**: Agora.io integration
3. **AI Features**: Content analysis, suggestions
4. **Gamification**: Badges, levels, rewards
5. **Referral System**: Creator and fan referrals
6. **Multi-language**: i18n support
7. **Dark Mode**: Full theme support
8. **Advanced Analytics**: Revenue forecasting

## Support & Maintenance

### Regular Tasks

**Daily**:
- Monitor error logs
- Review content reports
- Check payment processing

**Weekly**:
- Review analytics
- Update content
- Security scan

**Monthly**:
- Dependency updates
- Performance review
- Backup verification
- Compliance audit

---

For deployment instructions, see `DEPLOYMENT.md`
For legal requirements, see `LEGAL_COMPLIANCE.md`
