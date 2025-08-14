# Gem Passion - Vercel Deployment Guide

This guide will help you deploy your Gem Passion e-commerce platform to Vercel for public viewing.

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **GitHub Repository**: Your code should be in a GitHub repository
3. **Database**: Set up a PostgreSQL database (recommended: Neon, Supabase, or Railway)

## Step 1: Prepare Your Database

### Option A: Neon (Recommended - Free Tier Available)
1. Go to [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string (starts with `postgresql://`)
4. Save it for environment variables

### Option B: Supabase
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings > Database
4. Copy the connection string
5. Save it for environment variables

## Step 2: Get Stripe API Keys

1. Go to [dashboard.stripe.com](https://dashboard.stripe.com)
2. Navigate to Developers > API keys
3. Copy your **Publishable key** (starts with `pk_`)
4. Copy your **Secret key** (starts with `sk_`)
5. Save both for environment variables

## Step 3: Deploy to Vercel

### Method 1: Deploy via Vercel Dashboard (Recommended)

1. **Connect GitHub Repository**
   - Go to [vercel.com/dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your GitHub repository
   - Select the repository containing Gem Passion

2. **Configure Build Settings**
   - **Framework Preset**: Other
   - **Root Directory**: `.` (leave as default)
   - **Build Command**: `npm run build`
   - **Output Directory**: `client/dist`
   - **Install Command**: `npm install`

3. **Set Environment Variables**
   Click "Environment Variables" and add the following:

   ```
   DATABASE_URL=your_postgresql_connection_string
   STRIPE_SECRET_KEY=sk_test_or_live_your_stripe_secret_key
   VITE_STRIPE_PUBLIC_KEY=pk_test_or_live_your_stripe_public_key
   NODE_ENV=production
   ```

   **Optional Variables** (if you plan to use these features):
   ```
   SENDGRID_API_KEY=SG.your_sendgrid_api_key
   MPESA_CONSUMER_KEY=your_mpesa_consumer_key
   MPESA_CONSUMER_SECRET=your_mpesa_consumer_secret
   MPESA_PASSKEY=your_mpesa_passkey
   MPESA_SHORTCODE=your_mpesa_shortcode
   GOOGLE_CLOUD_PROJECT_ID=your_project_id
   GOOGLE_CLOUD_KEY_FILE=your_service_account_key_path
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for the build to complete (usually 2-3 minutes)
   - Your site will be available at `https://your-project-name.vercel.app`

### Method 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy from Project Root**
   ```bash
   vercel
   ```

4. **Follow the prompts**
   - Set up and deploy: Yes
   - Which scope: Select your account
   - Link to existing project: No
   - Project name: gem-passion (or your preferred name)
   - Directory: `.` (current directory)

5. **Set Environment Variables**
   ```bash
   vercel env add DATABASE_URL
   vercel env add STRIPE_SECRET_KEY
   vercel env add VITE_STRIPE_PUBLIC_KEY
   ```

## Step 4: Database Setup

After deployment, you need to set up your database tables:

1. **Run Database Migration**
   From your local environment (with the same DATABASE_URL):
   ```bash
   npm run db:push
   ```

2. **Alternative: Use Vercel CLI**
   ```bash
   vercel env pull .env.local
   npm run db:push
   ```

## Step 5: Verify Deployment

1. **Check Your Live Site**
   - Visit your Vercel URL: `https://your-project-name.vercel.app`
   - Verify the homepage loads correctly
   - Test navigation between pages
   - Check that products display properly

2. **Test Core Functionality**
   - Browse gemstone categories
   - Add items to cart
   - Test payment flow (use Stripe test cards)
   - Verify admin panel access (if needed)

## Step 6: Custom Domain (Optional)

1. **Add Custom Domain**
   - Go to your project in Vercel dashboard
   - Click "Domains"
   - Add your custom domain
   - Update DNS settings as instructed

## Troubleshooting

### Common Issues and Solutions

1. **Build Fails**
   - Check that all dependencies are in `package.json`
   - Verify TypeScript errors are resolved
   - Ensure environment variables are set

2. **Database Connection Issues**
   - Verify DATABASE_URL is correct
   - Check if database allows external connections
   - Ensure database is running

3. **Payment Issues**
   - Verify Stripe keys are correct
   - Check if using test vs live keys appropriately
   - Ensure HTTPS is enabled (Vercel provides this automatically)

4. **Images Not Loading**
   - Check that images are in the `attached_assets` directory
   - Verify image paths in the code
   - Ensure images are committed to Git

### Performance Tips

1. **Enable Analytics**
   - Go to your Vercel dashboard
   - Navigate to your project
   - Enable Vercel Analytics for insights

2. **Monitor Performance**
   - Use Vercel's built-in monitoring
   - Check Core Web Vitals
   - Monitor API response times

## Environment Variables Reference

### Required Variables
- `DATABASE_URL`: PostgreSQL connection string
- `STRIPE_SECRET_KEY`: Stripe secret key for payments
- `VITE_STRIPE_PUBLIC_KEY`: Stripe publishable key for frontend

### Optional Variables
- `SENDGRID_API_KEY`: For email notifications
- `MPESA_*`: For M-Pesa payments (Kenya)
- `GOOGLE_CLOUD_*`: For Google Cloud Storage

## Support

If you encounter issues:
1. Check Vercel's deployment logs
2. Verify all environment variables are set
3. Test locally with the same environment variables
4. Check database connectivity

Your Gem Passion platform will be live and accessible to customers worldwide once deployed!