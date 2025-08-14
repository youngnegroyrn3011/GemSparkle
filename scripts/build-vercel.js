#!/usr/bin/env node

/**
 * Vercel Build Script
 * Prepares the application for Vercel deployment
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 Building Gem Passion for Vercel deployment...');

// Step 1: Clean previous builds
console.log('🧹 Cleaning previous builds...');
if (fs.existsSync('client/dist')) {
  fs.rmSync('client/dist', { recursive: true, force: true });
}
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}

// Step 2: Build the client (frontend)
console.log('🏗️  Building frontend...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Frontend build completed');
} catch (error) {
  console.error('❌ Frontend build failed:', error.message);
  process.exit(1);
}

// Step 3: Verify build outputs
console.log('🔍 Verifying build outputs...');

const requiredFiles = [
  'client/dist/index.html',
  'client/dist/assets',
  'dist/index.js'
];

for (const file of requiredFiles) {
  if (!fs.existsSync(file)) {
    console.error(`❌ Missing build output: ${file}`);
    process.exit(1);
  }
}

// Step 4: Create Vercel-specific configurations
console.log('⚙️  Configuring for Vercel...');

// Ensure api directory structure for Vercel
const apiDir = 'api';
if (!fs.existsSync(apiDir)) {
  fs.mkdirSync(apiDir, { recursive: true });
}

// Create a serverless function entry point
const serverlessHandler = `
export { default } from '../dist/index.js';
`;

fs.writeFileSync(path.join(apiDir, 'index.js'), serverlessHandler);

// Step 5: Optimize static assets
console.log('📦 Optimizing static assets...');

// Copy attached_assets to client/dist for serving
const assetsSource = 'attached_assets';
const assetsDestination = 'client/dist/attached_assets';

if (fs.existsSync(assetsSource)) {
  if (fs.existsSync(assetsDestination)) {
    fs.rmSync(assetsDestination, { recursive: true, force: true });
  }
  
  function copyDir(src, dest) {
    fs.mkdirSync(dest, { recursive: true });
    const entries = fs.readdirSync(src, { withFileTypes: true });
    
    for (const entry of entries) {
      const srcPath = path.join(src, entry.name);
      const destPath = path.join(dest, entry.name);
      
      if (entry.isDirectory()) {
        copyDir(srcPath, destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }
  
  copyDir(assetsSource, assetsDestination);
  console.log('✅ Static assets copied to build directory');
}

// Step 6: Create deployment info
console.log('📋 Creating deployment info...');

const deploymentInfo = {
  buildTime: new Date().toISOString(),
  platform: 'vercel',
  nodeVersion: process.version,
  environment: 'production'
};

fs.writeFileSync(
  'client/dist/deployment-info.json', 
  JSON.stringify(deploymentInfo, null, 2)
);

console.log('🎉 Vercel build completed successfully!');
console.log('\n📋 Build Summary:');
console.log(`✅ Frontend built to: client/dist/`);
console.log(`✅ Backend built to: dist/`);
console.log(`✅ API endpoint: api/index.js`);
console.log(`✅ Static assets: client/dist/attached_assets/`);
console.log('\n🚀 Ready for Vercel deployment!');