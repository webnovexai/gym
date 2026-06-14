// server.js
// -----------------------------------------------------------------------
// Serverless Entry Point for the APEX Gym Express Application.
// Reconfigured for optimal integration with Vercel Serverless Functions.
// -----------------------------------------------------------------------

require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const bookingRoutes = require('./routes/bookingRoutes');

// Initialize base instance mapping
const app = express();

// Serverless Interceptor: Verify and re-attach database connectivity parameters per function call
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (databaseConnectionError) {
    next(databaseConnectionError);
  }
});

// Global Request Middleware Layers
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve all static assets natively out of the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Mount Operational API Framework Routers
app.use('/api/bookings', bookingRoutes);

// Health check checkpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    serverless: true, 
    timestamp: new Date().toISOString() 
  });
});

// 404 Route Catch Handler for API Queries
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint route target unavailable: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized Application Global Error Interceptor
app.use((err, req, res, next) => {
  console.error('🔥 Serverless execution loop exception caught:', err.stack || err.message);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Local Emulation Switch: Only initialize listener network hooks if running inside a local context
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Local simulation environment broadcasting on http://localhost:${PORT}`);
  });
}

// Export structural handler explicitly for edge execution environments
module.exports = app;