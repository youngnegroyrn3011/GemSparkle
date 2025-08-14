# 🚀 Quick Vercel Deployment Guide

## One-Click Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/gem-passion)

## 5-Minute Setup

### 1. Prerequisites
- GitHub account
- Vercel account (free)
- Database (Neon.tech recommended - free tier)

### 2. Database Setup (2 minutes)
1. Go to [neon.tech](https://neon.tech) → Create project
2. Copy connection string: `postgresql://username:password@host/database`
3. Keep this for step 4

### 3. Stripe Setup (2 minutes)
1. Go to [dashboard.stripe.com](https://dashboard.stripe.com)
2. Get API keys:
   - **Publishable key**: `pk_test_...` (safe to expose)
   - **Secret key**: `sk_test_...` (keep private)

### 4. Deploy to Vercel (1 minute)
1. **Import Project**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your GitHub repository
   - Click "Deploy"

2. **Add Environment Variables**
   ```
   DATABASE_URL=postgresql://your_connection_string
   STRIPE_SECRET_KEY=sk_test_your_secret_key
   VITE_STRIPE_PUBLIC_KEY=pk_test_your_public_key
   NODE_ENV=production
   ```

3. **Redeploy**
   - Click "Redeploy" after adding variables
   - Wait 2-3 minutes for build completion

### 5. Setup Database Tables
From your local environment:
```bash
# Use the same DATABASE_URL
export DATABASE_URL="postgresql://your_connection_string"
npm run db:push
```

## ✅ You're Live!
Your Gem Passion store is now live at `https://your-project.vercel.app`

## Test Your Deployment
- ✅ Homepage loads
- ✅ Products display correctly
- ✅ Cart functionality works
- ✅ Payment flow (use test card: 4242 4242 4242 4242)

## Optional Enhancements

### Custom Domain
1. In Vercel dashboard → Domains
2. Add your domain
3. Update DNS as instructed

### Email Notifications
Add `SENDGRID_API_KEY=SG.your_key` to environment variables

### Analytics
Enable Vercel Analytics in project settings

## Troubleshooting

**Build fails?**
- Check TypeScript errors: `npm run check`
- Verify all dependencies are installed

**Database connection issues?**
- Verify DATABASE_URL format
- Check database is accessible externally

**Payments not working?**
- Verify Stripe keys are correct
- Ensure using test keys for testing

## Support
- Vercel Support: [vercel.com/support](https://vercel.com/support)
- Stripe Support: [support.stripe.com](https://support.stripe.com)
- Neon Support: [neon.tech/docs](https://neon.tech/docs)