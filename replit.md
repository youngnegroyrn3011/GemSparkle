# Overview

Gem Passion is a premium e-commerce platform specializing in gemstones and crystals. The application features a beautifully designed storefront showcasing handpicked collections of rare and authentic gemstones, including healing stones, birthstones, rare specimens, and raw crystals. The platform provides a complete shopping experience with product browsing, cart management, PayPal payment integration, administrative controls for inventory management, and WhatsApp customer care integration for direct customer support.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with routes for home, admin, and 404 pages
- **UI Components**: shadcn/ui component library with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom gemstone-themed color palette (cream, beige, gold, bronze, brown, charcoal)
- **State Management**: TanStack Query for server state management and custom React Context for cart state
- **Layout**: Responsive design with mobile-first approach using CSS Grid and Flexbox
- **Mobile Navigation**: Dropdown navigation menu for small screens with hamburger toggle and overlay
- **Customer Support**: Integrated WhatsApp floating button and contact section for direct customer communication
- **Internationalization**: Comprehensive translation system supporting English, Norwegian, Swahili, and Afrikaans with smart text matching and context-aware translations
- **Gallery Integration**: Public gallery displaying all gemstone photos from uploaded database with featured filtering toggle

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Management**: In-memory storage with session-based cart functionality
- **API Design**: RESTful API endpoints for products, cart operations, orders, and admin functions

## Admin Panel Features (New)
- **Product Management**: Full CRUD operations for inventory management
- **Add Products**: Rich form with product details, pricing, categories, and stock status
- **Edit Products**: Inline editing with modal dialogs for comprehensive updates
- **Delete Products**: Secure deletion with confirmation prompts
- **Stock Management**: Toggle stock availability for each product
- **Dashboard Analytics**: Real-time stats showing total products, in-stock, and out-of-stock counts
- **Authentication**: Custom admin login with username/password (Nigel_Yrn/Qwezx123@#)

## Data Storage
- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle ORM with schema-first approach
- **Tables**: Products, cart items, orders, and admin users with proper relationships
- **Migrations**: Automated database migrations using Drizzle Kit

## Authentication & Authorization
- **Admin Authentication**: Simple username/password authentication for administrative access
- **Session Management**: Session-based cart tracking for guest users
- **Security**: Environment variable protection for sensitive credentials

## Payment Processing
- **PayPal Integration**: Full PayPal SDK integration for order creation and payment capture
- **Order Management**: Complete order lifecycle from creation to fulfillment
- **Payment Flow**: Secure server-side payment processing with client-side PayPal components

## Customer Support Integration
- **WhatsApp Integration**: Floating WhatsApp button with direct link to international Managing Directors
- **International Team**: Managing Directors across Norway (Kjellan Spinnargr), Sweden (Gunnar Tångring), South Africa (Belinda Nyapola), and Kenya (Nigel Odhiambo)
- **Contact Methods**: Multiple contact options including WhatsApp, traditional phone, and in-person consultation
- **Pre-filled Messages**: Automated message templates for gemstone consultation and support requests
- **Responsive Design**: WhatsApp button adapts to all screen sizes with hover effects and notifications

## Multi-Language Support System (New)
- **Smart Translation Engine**: Intelligent text matching with context-aware translations
- **Language Coverage**: Complete support for English (base), Norwegian, Swahili, and Afrikaans
- **Dynamic Translation**: Real-time language switching with automatic content translation
- **Performance Optimized**: Translation caching and batch processing for optimal user experience
- **Context-Aware**: Different translations for product, navigation, admin, and customer service contexts
- **HTML Support**: Translates HTML content while preserving markup structure
- **User Preference Storage**: Language selection persisted in browser localStorage
- **Smart Fallbacks**: Graceful degradation to English when translations unavailable

## Gallery System Integration (New)
- **Database-Driven Gallery**: Public gallery displays all gemstone photos from uploaded database
- **Featured Filter Toggle**: Toggle between all gemstones and featured-only display
- **Advanced Search**: Search by name, description, tags, origin with category filtering
- **Gallery Statistics**: Dynamic stats showing total, featured, and in-stock counts
- **View Tracking**: Automatic tracking of gemstone popularity through view counts
- **Responsive Grid**: Adaptive layout supporting 2-4 columns based on screen size
- **Detail Modals**: Rich gemstone detail views with specifications and metaphysical properties
- **WhatsApp Integration**: Direct customer inquiry system for specific gemstones

# External Dependencies

## Core Technologies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe database operations and migrations
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight client-side routing
- **@radix-ui/***: Accessible UI component primitives

## Payment Services
- **@paypal/paypal-server-sdk**: Official PayPal payment processing SDK
- **PayPal API**: Production and sandbox payment environments
- **Stripe**: Credit card and international payment processing
- **M-Pesa**: Mobile payments for Kenyan market

## Object Storage
- **@google-cloud/storage**: Cloud storage for product images and assets
- **Replit Object Storage**: Integrated storage when running on Replit
- **Platform-agnostic**: Automatically detects environment and adapts storage configuration

## Development Tools
- **Vite**: Fast development server and build tool
- **TypeScript**: Type safety across the entire application
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Fast JavaScript bundling for production

## UI/UX Libraries
- **class-variance-authority**: Type-safe component variants
- **clsx**: Conditional CSS class management
- **lucide-react**: Modern icon library
- **date-fns**: Date manipulation utilities

## Development Environment
- **Platform Independent**: Works on Replit, Vercel, Railway, Heroku, and local environments
- **PostCSS**: CSS processing with Autoprefixer
- **Font Awesome**: Icon library for enhanced visual elements
- **Google Fonts**: Custom typography (Playfair Display and Inter)

# Deployment Readiness

## Platform Independence
The application is designed to work across multiple hosting platforms:
- ✅ **Replit**: Full native support with integrated object storage
- ✅ **Vercel**: Full-stack deployment with serverless functions (READY)
- ✅ **Netlify**: Frontend deployment with external API
- ✅ **Railway/Render**: Full-stack deployment with PostgreSQL
- ✅ **Heroku**: Complete application deployment
- ✅ **Local Development**: Docker and traditional setups

## Vercel Deployment Configuration (Latest Update)
- **Build System**: Optimized Vite build with serverless function support
- **API Routes**: Configured for Vercel serverless functions at `/api/*`
- **Static Assets**: Automatic serving from `client/dist` with attached_assets support
- **Environment Variables**: Complete setup guide with required and optional variables
- **Database**: PostgreSQL with Neon.tech integration for serverless compatibility
- **Payment Processing**: Stripe integration with test and production key support
- **Build Verification**: Automated build script with deployment readiness checks

## Environment Detection
The system automatically detects the runtime environment and adapts:
- **Object Storage**: Uses Replit storage on Replit, Google Cloud Storage elsewhere
- **Database**: Supports Neon serverless PostgreSQL and traditional PostgreSQL
- **Build Process**: Optimized for both development and production environments
- **API Routing**: Adapts between Express server (development) and serverless functions (Vercel)

## Security Features
- Environment variable validation on startup
- Secure payment processing with multiple providers
- Database connection encryption
- API endpoint protection and rate limiting
- CORS configuration for cross-origin requests

## Deployment Documentation
- **VERCEL_DEPLOYMENT.md**: Comprehensive step-by-step deployment guide
- **QUICK_DEPLOY.md**: 5-minute quick start guide for rapid deployment
- **DEPLOYMENT_CHECKLIST.md**: Pre and post-deployment verification checklist
- **vercel.json**: Production-ready Vercel configuration
- **api/index.js**: Serverless function entry point for API routes