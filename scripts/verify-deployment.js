#!/usr/bin/env node

/**
 * Deployment Verification Script
 * Checks if the application is ready for deployment
 */

import fs from 'fs';
import path from 'path';

const requiredEnvVars = [
  'DATABASE_URL',
  'STRIPE_SECRET_KEY',
  'VITE_STRIPE_PUBLIC_KEY'
];

const optionalEnvVars = [
  'SENDGRID_API_KEY',
  'MPESA_CONSUMER_KEY',
  'GOOGLE_CLOUD_PROJECT_ID'
];

function checkEnvironmentVariables() {
  console.log('🔍 Checking environment variables...');
  
  const missing = [];
  const present = [];
  
  for (const envVar of requiredEnvVars) {
    if (process.env[envVar]) {
      present.push(envVar);
    } else {
      missing.push(envVar);
    }
  }
  
  if (missing.length > 0) {
    console.log('❌ Missing required environment variables:');
    missing.forEach(env => console.log(`   - ${env}`));
    return false;
  }
  
  console.log('✅ All required environment variables present');
  return true;
}

function checkDependencies() {
  console.log('🔍 Checking dependencies...');
  
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    
    // Check for Replit-specific dependencies in production
    const replitDeps = Object.keys(packageJson.devDependencies || {}).filter(dep => 
      dep.includes('@replit')
    );
    
    if (replitDeps.length > 0) {
      console.log('⚠️  Replit-specific dependencies found in devDependencies (OK for development):');
      replitDeps.forEach(dep => console.log(`   - ${dep}`));
    }
    
    console.log('✅ Dependencies check passed');
    return true;
  } catch (error) {
    console.log('❌ Error reading package.json');
    return false;
  }
}

function checkBuildFiles() {
  console.log('🔍 Checking build configuration...');
  
  const requiredFiles = [
    'package.json',
    'vite.config.ts',
    'tsconfig.json',
    'drizzle.config.ts'
  ];
  
  for (const file of requiredFiles) {
    if (!fs.existsSync(file)) {
      console.log(`❌ Missing required file: ${file}`);
      return false;
    }
  }
  
  console.log('✅ All required build files present');
  return true;
}

function checkDatabaseConnection() {
  console.log('🔍 Checking database configuration...');
  
  if (!process.env.DATABASE_URL) {
    console.log('❌ DATABASE_URL not configured');
    return false;
  }
  
  // Basic URL validation
  try {
    const url = new URL(process.env.DATABASE_URL);
    if (url.protocol !== 'postgresql:' && url.protocol !== 'postgres:') {
      console.log('❌ DATABASE_URL must be a PostgreSQL connection string');
      return false;
    }
  } catch {
    console.log('❌ Invalid DATABASE_URL format');
    return false;
  }
  
  console.log('✅ Database configuration valid');
  return true;
}

function generateDeploymentReport() {
  console.log('\n📋 DEPLOYMENT READINESS REPORT');
  console.log('================================');
  
  const checks = [
    { name: 'Environment Variables', fn: checkEnvironmentVariables },
    { name: 'Dependencies', fn: checkDependencies },
    { name: 'Build Files', fn: checkBuildFiles },
    { name: 'Database Configuration', fn: checkDatabaseConnection }
  ];
  
  let allPassed = true;
  
  for (const check of checks) {
    const passed = check.fn();
    if (!passed) allPassed = false;
  }
  
  console.log('\n🎯 SUMMARY');
  console.log('===========');
  
  if (allPassed) {
    console.log('✅ PROJECT IS READY FOR DEPLOYMENT!');
    console.log('\nNext steps:');
    console.log('1. Run: npm run build');
    console.log('2. Deploy to your chosen platform');
    console.log('3. Set environment variables on the platform');
    console.log('4. Run database migrations: npm run db:push');
  } else {
    console.log('❌ PROJECT IS NOT READY FOR DEPLOYMENT');
    console.log('\nPlease fix the issues above before deploying.');
  }
  
  console.log('\n📚 SUPPORTED PLATFORMS:');
  console.log('- Replit (native support)');
  console.log('- Vercel/Netlify (frontend only)');
  console.log('- Railway/Render (full-stack)');
  console.log('- Heroku (full-stack)');
  console.log('- Docker (containerized)');
  
  return allPassed;
}

// Run verification
if (import.meta.url === `file://${process.argv[1]}`) {
  generateDeploymentReport();
}

export { generateDeploymentReport };