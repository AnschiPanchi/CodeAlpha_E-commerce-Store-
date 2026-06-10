// express: A fast, minimalist web framework for Node.js. It helps set up web servers, handle routes, and process requests.
const express = require('express');

// express-session: Middleware to handle user sessions.
// It stores session data on the server (like the user's shopping cart or logged-in status) and sets a cookie in the user's browser to link them back to their session.
const session = require('express-session');

// path: Utility module to work with file and directory paths.
const path = require('path');

// Import custom routers and error handling middleware
const apiRoutes = require('./routes/apiRoutes');
const errorHandler = require('./middleware/errorHandler');

/**
 * Creates and configures the Express application.
 */
function createApp() {
  const app = express();

  // Middleware 1: Parses incoming request bodies containing JSON data (so we can access req.body).
  app.use(express.json());

  // Middleware 2: Configures user sessions.
  app.use(
    session({
      // secret: Used to sign the session ID cookie. Keep this secret and secure!
      secret: process.env.SESSION_SECRET || 'codealpha-store-session',
      // resave: Forces the session to be saved back to the session store, even if it wasn't modified. We set it to false.
      resave: false,
      // saveUninitialized: Forces an "uninitialized" session to be saved to the store. Setting it to false saves server storage space.
      saveUninitialized: false,
    })
  );

  // Middleware 3: Serves static files (HTML, CSS, JS, images) from the 'frontend' directory.
  // path.join(__dirname, '..', 'frontend') dynamically resolves to: workspace/frontend
  app.use(express.static(path.join(__dirname, '..', 'frontend')));

  // Middleware 4: Prefixes all API routes with '/api'.
  // Any request starting with /api (e.g. /api/products) will be handled by apiRoutes.
  app.use('/api', apiRoutes);

  // Route: Health check endpoint to verify the server is running.
  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Route: Serve the main catalog page (index.html) at the root URL (/)
  app.get('/', (_req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
  });

  // Route: Serve the product details page (product.html) at (/product)
  app.get('/product', (_req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'product.html'));
  });

  // Middleware 5: Error handling middleware.
  // This must be loaded last. If any route handler throws an error, Express will pass it here to return a clean error response.
  app.use(errorHandler);

  return app;
}

// Export the createApp function
module.exports = createApp;