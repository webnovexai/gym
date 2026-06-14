// utils/whatsapp.js
// -----------------------------------------------------------------------
// Helper module responsible for sending a WhatsApp notification to the
// gym admin whenever a new class booking is created.
//
// Supports TWO interchangeable providers, selected via the
// WHATSAPP_PROVIDER environment variable:
//
//   1. "twilio"  (default) - uses the official Twilio Node SDK and the
//      Twilio WhatsApp Sandbox / Business API.
//
//   2. "gateway" - sends a plain HTTP POST request via axios to a
//      third-party WhatsApp gateway such as UltraMsg or Whapi. This is
//      handy for developers who don't want to set up a Twilio account.
//
// In both cases, the function builds the SAME formatted message and
// returns a boolean indicating whether the notification was sent
// successfully. A failure to send a WhatsApp message should NEVER block
// or fail the booking itself - it is treated as a non-critical,
// best-effort side effect.
// -----------------------------------------------------------------------

const axios = require('axios');

/**
 * Builds the formatted WhatsApp notification message for a new booking.
 *
 * @param {Object} booking - The booking details
 * @param {string} booking.customerName
 * @param {string} booking.phoneNumber
 * @param {string} booking.className
 * @param {string} booking.slotTime
 * @returns {string} The formatted message body
 */
const buildBookingMessage = ({ customerName, phoneNumber, className, slotTime }) => {
  return (
    `🚨 *New Gym Slot Booked!*\n` +
    `🏋️‍♂️ *Class:* ${className}\n` +
    `👤 *Customer:* ${customerName}\n` +
    `📱 *Phone:* ${phoneNumber}\n` +
    `⏰ *Time:* ${slotTime}`
  );
};

/**
 * Sends a WhatsApp message using the Twilio API.
 *
 * @param {string} messageBody - The text content of the WhatsApp message
 * @returns {Promise<boolean>} true if sent successfully, false otherwise
 */
const sendViaTwilio = async (messageBody) => {
  try {
    // Validate that all required Twilio env vars are present before
    // attempting to initialize the client.
    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_NUMBER, ADMIN_WHATSAPP_NUMBER } =
      process.env;

    if (
      !TWILIO_ACCOUNT_SID ||
      !TWILIO_AUTH_TOKEN ||
      !TWILIO_WHATSAPP_NUMBER ||
      !ADMIN_WHATSAPP_NUMBER
    ) {
      console.warn(
        '⚠️  Twilio WhatsApp notification skipped: missing one or more required env vars ' +
          '(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_NUMBER, ADMIN_WHATSAPP_NUMBER).'
      );
      return false;
    }

    // The Twilio SDK is required lazily here so that the app can still
    // boot even if the package has not been installed yet (e.g. when
    // someone is using the gateway provider instead).
    const twilio = require('twilio');
    const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

    const message = await client.messages.create({
      from: TWILIO_WHATSAPP_NUMBER, // e.g. "whatsapp:+14155238886"
      to: ADMIN_WHATSAPP_NUMBER, // e.g. "whatsapp:+1234567890"
      body: messageBody,
    });

    console.log(`✅ WhatsApp notification sent via Twilio (SID: ${message.sid})`);
    return true;
  } catch (error) {
    // Log the error but do not throw - notification failures should not
    // crash the booking flow.
    console.error('❌ Failed to send WhatsApp notification via Twilio:', error.message);
    return false;
  }
};

/**
 * Sends a WhatsApp message using a generic HTTP gateway (e.g. UltraMsg, Whapi).
 *
 * UltraMsg-style APIs typically accept a POST request with the following
 * form-encoded (or JSON) body:
 *   {
 *     token: "<your-instance-token>",
 *     to: "<recipient-phone-number>",
 *     body: "<message-text>"
 *   }
 *
 * If your specific gateway uses a different payload shape, adjust the
 * `payload` object below accordingly - the rest of the flow stays the same.
 *
 * @param {string} messageBody - The text content of the WhatsApp message
 * @returns {Promise<boolean>} true if sent successfully, false otherwise
 */
const sendViaGateway = async (messageBody) => {
  try {
    const { WHATSAPP_GATEWAY_URL, WHATSAPP_GATEWAY_TOKEN, WHATSAPP_GATEWAY_ADMIN_NUMBER } =
      process.env;

    if (!WHATSAPP_GATEWAY_URL || !WHATSAPP_GATEWAY_TOKEN || !WHATSAPP_GATEWAY_ADMIN_NUMBER) {
      console.warn(
        '⚠️  Gateway WhatsApp notification skipped: missing one or more required env vars ' +
          '(WHATSAPP_GATEWAY_URL, WHATSAPP_GATEWAY_TOKEN, WHATSAPP_GATEWAY_ADMIN_NUMBER).'
      );
      return false;
    }

    const payload = {
      token: WHATSAPP_GATEWAY_TOKEN,
      to: WHATSAPP_GATEWAY_ADMIN_NUMBER,
      body: messageBody,
    };

    const response = await axios.post(WHATSAPP_GATEWAY_URL, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000, // 10 second timeout so a slow gateway never hangs the request
    });

    console.log('✅ WhatsApp notification sent via HTTP gateway:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Failed to send WhatsApp notification via gateway:', error.message);
    return false;
  }
};

/**
 * Public entry point: sends a WhatsApp notification to the gym admin
 * about a newly created booking. Automatically picks the provider based
 * on the WHATSAPP_PROVIDER environment variable ("twilio" by default,
 * or "gateway").
 *
 * @param {Object} booking - The booking details (customerName, phoneNumber, className, slotTime)
 * @returns {Promise<boolean>} true if the notification was sent successfully
 */
const sendBookingWhatsAppNotification = async (booking) => {
  const messageBody = buildBookingMessage(booking);
  const provider = (process.env.WHATSAPP_PROVIDER || 'twilio').toLowerCase();

  if (provider === 'gateway') {
    return sendViaGateway(messageBody);
  }

  // Default to Twilio
  return sendViaTwilio(messageBody);
};

module.exports = {
  sendBookingWhatsAppNotification,
  buildBookingMessage,
};
