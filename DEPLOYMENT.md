# Gem Passion - Deployment Guide

This project is a full-stack e-commerce platform for gemstones that can be deployed to various hosting platforms.

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Environment variables configured

## Required Environment Variables

### Database
```
DATABASE_URL=postgresql://username:password@host:port/database
PGHOST=your_postgres_host
PGPORT=5432
PGUSER=your_postgres_user
PGPASSWORD=your_postgres_password
PGDATABASE=your_database_name
```

### Payment Processing
```
STRIPE_SECRET_KEY=sk_live_or_test_key
VITE_STRIPE_PUBLIC_KEY=pk_live_or_test_key
```

### M-Pesa Payments (Optional - Kenya)
```
MPESA_CONSUMER_KEY=your_mpesa_consumer_key
MPESA_CONSUMER_SECRET=your_mpesa_consumer_secret
MPESA_PASSKEY=your_mpesa_passkey
MPESA_SHORTCODE=your_mpesa_shortcode
```

### Email Service (Optional)
```
SENDGRID_API_KEY=your_sendgrid_api_key
```

### Google Cloud Storage (for non-Replit deployments)
```
GOOGLE_CLOUD_PROJECT_ID=your_project_id
GOOGLE_CLOUD_KEY_FILE=/path/to/service-account-key.json
PUBLIC_OBJECT_SEARCH_PATHS=public
PRIVATE_OBJECT_DIR=.private
```

### Server Configuration
```
PORT=5000
NODE_ENV=production
```

## Build Process

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Database Setup**
   ```bash
   npm run db:push
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

4. **Start Production Server**
   ```bash
   npm start
   ```

## Deployment Platforms

### Vercel/Netlify (Frontend Only)
For static deployment, you can build just the frontend:
```bash
cd client && npm run build
```

### Railway/Render/Heroku (Full Stack)
These platforms can deploy the full application:

1. Connect your GitHub repository
2. Set environment variables in platform dashboard
3. Use build command: `npm run build`
4. Use start command: `npm start`

### Docker Deployment
Create a `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

## Database Migration
The project uses Drizzle ORM. Run migrations:
```bash
npm run db:push
```

## Static Assets
Static assets are served from `/attached_assets` directory. Ensure this directory is included in deployment.

## Security Notes
- Never commit `.env` files
- Use secure PostgreSQL connections in production
- Enable HTTPS for payment processing
- Validate all environment variables on startup

## Performance Optimization
- Enable gzip compression on server
- Use CDN for static assets
- Configure database connection pooling
- Enable caching for API responses

## Health Check Endpoint
The server includes basic health monitoring. Check server status at `/api/products` endpoint.

## Troubleshooting
- Ensure PORT environment variable is set
- Verify database connectivity
- Check payment API configurations
- Monitor server logs for errors