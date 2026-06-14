// models/Booking.js
// -----------------------------------------------------------------------
// Defines the Mongoose schema and model for a class booking.
// Synchronized explicitly with the high-end luxury frontend disciplines.
// -----------------------------------------------------------------------

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
    minlength: [2, 'Customer name must be at least 2 characters long'],
    maxlength: [100, 'Customer name cannot exceed 100 characters'],
  },

  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [
      /^\+?[1-9]\d{6,14}$/,
      'Please provide a valid phone number including country code (e.g. +15551234567)',
    ],
  },

  className: {
    type: String,
    required: [true, 'Class name is required'],
    trim: true,
    enum: {
      // Synchronized with frontend values
      values: ['Strength Architecture', 'High-Octane HIIT', 'Kinetic Yoga', 'Elite CrossFit'],
      message: '{VALUE} is not an available athletic discipline',
    },
  },

  slotTime: {
    type: String,
    required: [true, 'A preferred time slot is required'],
    trim: true,
  },

  whatsappNotified: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

bookingSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);