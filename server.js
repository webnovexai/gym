// server.js
// -----------------------------------------------------------------------
// Main entry point for the IronCore Gym Express application.
//
// Responsibilities:
//   - Load environment variables from .env
//   - Connect to MongoDB
//   - Configure global middleware (JSON parsing, CORS, static files)
//   - Mount API routes
//   - Serve the static frontend (public/ folder)
//   - Provide a global error-handling middleware
// -----------------------------------------------------------------------

// Load environment variables from .env into process.env as early as possible.
require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const bookingRoutes = require('./routes/bookingRoutes');

// ---------------------------------------------------------------------
// Initialize Express app
// ---------------------------------------------------------------------
const app = express();

// ---------------------------------------------------------------------
// Connect to MongoDB
// ---------------------------------------------------------------------
connectDB();

// ---------------------------------------------------------------------
// Global Middleware
// ---------------------------------------------------------------------

// Enable Cross-Origin Resource Sharing so the frontend (even if served
// from a different origin during development) can call the API.
app.use(cors());

// Parse incoming JSON request bodies (e.g. the booking form submission).
app.use(express.json());

// Parse incoming URL-encoded bodies (for traditional HTML form posts,
// kept here for completeness even though main.js uses fetch + JSON).
app.use(express.urlencoded({ extended: true }));

// Serve all static frontend files (HTML, CSS, JS, images) from the
// "public" directory. This means visiting "/" will serve
// "public/index.html" automatically.
app.use(express.static(path.join(__dirname, 'public')));

// ---------------------------------------------------------------------
// API Routes
// ---------------------------------------------------------------------

// All booking-related endpoints are mounted under /api/bookings
//   POST /api/bookings -> create a booking
//   GET  /api/bookings -> list bookings
app.use('/api/bookings', bookingRoutes);

// Simple health-check endpoint, handy for uptime monitoring / load balancers.
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------------
// 404 Handler for unknown API routes
// ---------------------------------------------------------------------
// This only triggers for requests starting with /api/* that did not
// match any route above. Non-API requests fall through to
// express.static, which will serve the relevant HTML page (or its own
// 404 if the file truly doesn't exist).
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ---------------------------------------------------------------------
// Global Error-Handling Middleware
// ---------------------------------------------------------------------
// Any error passed via next(error) from the route handlers lands here.
// Express recognizes this as an error handler because it takes 4
// arguments (err, req, res, next).
app.use((err, req, res, next) => {
  console.error('🔥 Unhandled Error:', err.stack || err.message);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    // Only expose the stack trace in development for debugging purposes.
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ---------------------------------------------------------------------
// Start the Server
// ---------------------------------------------------------------------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 IronCore Gym server running on http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});
