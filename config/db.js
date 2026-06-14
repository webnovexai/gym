// config/db.js
// -----------------------------------------------------------------------
// Serverless-optimized MongoDB connection handler using Mongoose.
// Caches the connection state across serverless invocations to prevent
// exhaustion of the database connection pool on platforms like Vercel.
// -----------------------------------------------------------------------

const mongoose = require('mongoose');

// Establish an explicit global caching namespace to sustain serverless sleep cycles
let cachedConnection = global.mongoose;

if (!cachedConnection) {
  cachedConnection = global.mongoose = { conn: null, promise: null };
}

const connectDB = async () => {
  // Guard clause checking connection parameters before attempting attachment routines
  if (!process.env.MONGO_URI) {
    throw new Error(
      'MONGO_URI is not defined. Please verify your environment configurations inside Vercel.'
    );
  }

  // Instantly resolve warm active connections instead of rebuilding connections sequentially
  if (cachedConnection.conn) {
    return cachedConnection.conn;
  }

  // Create connection chain promises cleanly if the initialization track is vacant
  if (!cachedConnection.promise) {
    const databaseOptions = {
      bufferCommands: false, // Turn off fallback buffering mechanics for swift serverless responses
    };

    cachedConnection.promise = mongoose.connect(process.env.MONGO_URI, databaseOptions).then((mongooseInstance) => {
      console.log(`✅ MongoDB Connection Established: ${mongooseInstance.connection.host}`);
      return mongooseInstance;
    });
  }

  try {
    cachedConnection.conn = await cachedConnection.promise;
  } catch (error) {
    cachedConnection.promise = null;
    console.error('❌ Serverless MongoDB Connection Resolution Exception:', error.message);
    throw error;
  }

  return cachedConnection.conn;
};

module.exports = connectDB;