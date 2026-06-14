// routes/bookingRoutes.js
// -----------------------------------------------------------------------
// Defines all Express routes related to class bookings.
// Updated to natively validate synchronized luxury gym disciplines.
// -----------------------------------------------------------------------

const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const { sendBookingWhatsAppNotification } = require('../utils/whatsapp');

const PHONE_REGEX = /^\+?[1-9]\d{6,14}$/;

// Synchronized list matching frontend configurations perfectly
const VALID_CLASSES = ['Strength Architecture', 'High-Octane HIIT', 'Kinetic Yoga', 'Elite CrossFit'];

/**
 * @route   POST /api/bookings
 * @desc    Create a new class booking, save it to MongoDB, and send a
 * WhatsApp notification to the gym admin.
 * @access  Public
 */
router.post('/', async (req, res, next) => {
  try {
    const { customerName, phoneNumber, className, slotTime } = req.body;

    // ---------------------------------------------------------------
    // 1. INPUT SANITIZATION & VALIDATION
    // ---------------------------------------------------------------
    const errors = [];

    if (!customerName || typeof customerName !== 'string' || !customerName.trim()) {
      errors.push('Customer name is required.');
    }

    if (!phoneNumber || typeof phoneNumber !== 'string' || !phoneNumber.trim()) {
      errors.push('Phone number is required.');
    } else {
      const sanitizedPhone = phoneNumber.replace(/\s+/g, '');
      if (!PHONE_REGEX.test(sanitizedPhone)) {
        errors.push(
          'Phone number must include a country code and contain 7-15 digits (e.g. +919876543210).'
        );
      }
    }

    if (!className || typeof className !== 'string' || !className.trim()) {
      errors.push('Class selection is required.');
    } else if (!VALID_CLASSES.includes(className.trim())) {
      errors.push(`Class must be one of: ${VALID_CLASSES.join(', ')}.`);
    }

    if (!slotTime || typeof slotTime !== 'string' || !slotTime.trim()) {
      errors.push('A preferred time slot is required.');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check your booking details.',
        errors,
      });
    }

    // ---------------------------------------------------------------
    // 2. PERSIST RECORD TO MONGO ARCHIVE
    // ---------------------------------------------------------------
    const booking = new Booking({
      customerName: customerName.trim(),
      phoneNumber: phoneNumber.trim().replace(/\s+/g, ''),
      className: className.trim(),
      slotTime: slotTime.trim(),
    });

    await booking.save();

    // ---------------------------------------------------------------
    // 3. SECURE WHATSAPP DISPATCH TO ADMINISTRATIVE LINK
    // ---------------------------------------------------------------
    const notified = await sendBookingWhatsAppNotification({
      customerName: booking.customerName,
      phoneNumber: booking.phoneNumber,
      className: booking.className,
      slotTime: booking.slotTime,
    });

    booking.whatsappNotified = notified;
    await booking.save();

    // ---------------------------------------------------------------
    // 4. EMIT RESPONSE TO FRONTEND CLIENT
    // ---------------------------------------------------------------
    return res.status(201).json({
      success: true,
      message: 'Booking successful!',
      booking,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check your booking details.',
        errors: messages,
      });
    }
    next(error);
  }
});

/**
 * @route   GET /api/bookings
 * @desc    Retrieve all bookings, most recent first.
 * @access  Public
 */
router.get('/', async (req, res, next) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;