// config/db.js
// -----------------------------------------------------------------------
// Handles the connection to MongoDB using Mongoose.
// Reads the connection string from process.env.MONGO_URI (loaded via
// dotenv in server.js). Logs a clear success message on connection and
// exits the process if the connection fails, since the app cannot
// function without a database.
// -----------------------------------------------------------------------

const mongoose = require('mongoose');

/**
 * Connects to MongoDB using the URI provided in environment variables.
 * On success, logs the host that was connected to.
 * On failure, logs the error and terminates the Node process with a
 * non-zero exit code so that process managers (PM2, Docker, etc.) know
 * the app failed to start correctly.
 */
const connectDB = async () => {
  try {
    // Guard clause: make sure the URI is actually defined before trying
    // to connect, so we get a friendly error instead of a cryptic one.
    if (!process.env.MONGO_URI) {
      throw new Error(
        'MONGO_URI is not defined. Please set it in your .env file.'
      );
    }

    // Attempt the connection. Mongoose 8+ no longer needs the legacy
    // useNewUrlParser / useUnifiedTopology options, but they are
    // harmless to omit.
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📦 Database Name: ${conn.connection.name}`);
  } catch (error) {
    // Log full error details to help with debugging connection issues
    // (wrong credentials, IP not whitelisted on Atlas, etc.)
    console.error('❌ MongoDB Connection Error:', error.message);

    // Exit the process - there is no point running the server without
    // a working database connection.
    process.exit(1);
  }
};

// Optional: listen for connection-level events after the initial
// connection has been established. Useful for catching dropped
// connections during runtime.
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB connection lost. Attempting to reconnect...');
});

mongoose.connection.on('reconnected', () => {
  console.log('🔄 MongoDB reconnected successfully.');
});

module.exports = connectDB;
