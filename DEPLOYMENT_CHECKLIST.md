# 📋 Vercel Deployment Checklist

## Pre-Deployment Setup

### ✅ 1. Database Preparation
- [ ] PostgreSQL database created (Neon/Supabase/Railway)
- [ ] Connection string obtained
- [ ] Database allows external connections
- [ ] Database tables created: `npm run db:push`

### ✅ 2. Payment Setup
- [ ] Stripe account created
- [ ] Test API keys obtained:
  - [ ] Publishable key (`pk_test_...`)
  - [ ] Secret key (`sk_test_...`)
- [ ] Live keys ready for production (optional)

### ✅ 3. Code Repository
- [ ] Code pushed to GitHub
- [ ] All changes committed
- [ ] Build runs successfully: `npm run build`
- [ ] TypeScript errors resolved: `npm run check`

## Vercel Deployment

### ✅ 4. Vercel Project Setup
- [ ] Vercel account created
- [ ] GitHub repository imported
- [ ] Project name configured
- [ ] Build settings configured:
  - [ ] Build Command: `npm run build`
  - [ ] Output Directory: `client/dist`
  - [ ] Install Command: `npm install`

### ✅ 5. Environment Variables
- [ ] `DATABASE_URL` - PostgreSQL connection string
- [ ] `STRIPE_SECRET_KEY` - Stripe secret key
- [ ] `VITE_STRIPE_PUBLIC_KEY` - Stripe publishable key
- [ ] `NODE_ENV` - Set to `production`

Optional variables:
- [ ] `SENDGRID_API_KEY` - Email service
- [ ] `MPESA_*` - M-Pesa payments (Kenya)
- [ ] `GOOGLE_CLOUD_*` - Google Cloud Storage

### ✅ 6. Initial Deployment
- [ ] First deployment completed
- [ ] Build logs reviewed for errors
- [ ] Site accessible at Vercel URL
- [ ] No 500/404 errors on homepage

## Post-Deployment Testing

### ✅ 7. Functionality Testing
- [ ] Homepage loads correctly
- [ ] Product catalog displays
- [ ] Product images load
- [ ] Category navigation works
- [ ] Search functionality works
- [ ] Mobile responsiveness verified

### ✅ 8. E-commerce Features
- [ ] Add to cart functionality
- [ ] Cart page displays correctly
- [ ] Checkout modal opens
- [ ] Payment form loads
- [ ] Test payment with Stripe test card:
  - Card: `4242 4242 4242 4242`
  - Expiry: Any future date
  - CVC: Any 3 digits

### ✅ 9. Admin Features (if applicable)
- [ ] Admin login works
- [ ] Product management functional
- [ ] Database operations working

### ✅ 10. Performance & SEO
- [ ] Page load speeds acceptable
- [ ] Core Web Vitals good
- [ ] Meta tags present
- [ ] Open Graph tags working
- [ ] Mobile PageSpeed score >90

## Production Readiness

### ✅ 11. Security
- [ ] HTTPS enabled (automatic with Vercel)
- [ ] Environment variables secured
- [ ] No sensitive data in frontend
- [ ] API endpoints protected
- [ ] CORS configured properly

### ✅ 12. Monitoring
- [ ] Vercel Analytics enabled
- [ ] Error tracking configured
- [ ] Performance monitoring active
- [ ] Database monitoring enabled

### ✅ 13. Content & Legal
- [ ] Product information accurate
- [ ] Pricing displayed correctly
- [ ] Contact information updated
- [ ] Privacy policy available
- [ ] Terms of service available
- [ ] Return/refund policy clear

## Optional Enhancements

### ✅ 14. Domain & Branding
- [ ] Custom domain configured
- [ ] SSL certificate active
- [ ] Favicon uploaded
- [ ] Brand colors consistent

### ✅ 15. Advanced Features
- [ ] Email notifications working
- [ ] Multi-currency support tested
- [ ] International shipping options
- [ ] Customer support integration
- [ ] Analytics and tracking

## Launch Day

### ✅ 16. Final Checks
- [ ] All test orders processed successfully
- [ ] Payment confirmations received
- [ ] Order data stored correctly
- [ ] Customer notifications sent
- [ ] Admin notifications working

### ✅ 17. Go Live
- [ ] Switch to live Stripe keys
- [ ] Update any hardcoded URLs
- [ ] Announce launch
- [ ] Monitor for issues
- [ ] Customer support ready

## Common Issues & Solutions

**Build Fails**
- Check TypeScript errors: `npm run check`
- Verify all dependencies in package.json
- Check build logs in Vercel dashboard

**Database Connection**
- Verify DATABASE_URL format
- Check database firewall settings
- Test connection locally first

**Payment Issues**
- Verify Stripe keys are correct
- Check webhook endpoints
- Test with various card types

**Performance Issues**
- Optimize images
- Enable caching
- Check bundle sizes
- Monitor API response times

## Support Resources

- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Stripe Docs**: [stripe.com/docs](https://stripe.com/docs)
- **Neon Docs**: [neon.tech/docs](https://neon.tech/docs)
- **GitHub Support**: [support.github.com](https://support.github.com)

---

✅ **Ready for Launch!** Once all items are checked, your Gem Passion store is ready for customers!