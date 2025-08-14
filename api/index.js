// Vercel serverless function entry point
// This file routes API requests to the main Express server

import('../dist/index.js').then(({ default: app }) => {
  module.exports = app;
}).catch(error => {
  console.error('Failed to load server:', error);
  module.exports = (req, res) => {
    res.status(500).json({ error: 'Server initialization failed' });
  };
});