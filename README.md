# IronCore Gym — Full-Stack Gym Website

A complete, responsive gym website with online class booking and **instant
WhatsApp notifications** to the gym admin whenever a slot is booked.

## Tech Stack

- **Frontend:** HTML5, Vanilla CSS, Vanilla JavaScript
- **Backend:** Node.js + Express.js
- **Database:** MongoDB (via Mongoose)
- **Notifications:** Twilio WhatsApp API (or a custom HTTP gateway like UltraMsg/Whapi)

## Project Structure

```
├── config/
│   └── db.js              # MongoDB connection
├── models/
│   └── Booking.js          # Mongoose booking schema
├── routes/
│   └── bookingRoutes.js    # /api/bookings endpoints
├── utils/
│   └── whatsapp.js          # WhatsApp notification helper (Twilio + gateway)
├── public/
│   ├── index.html           # Homepage
│   ├── classes.html         # Classes + booking modal
│   ├── trainers.html        # Trainer profiles
│   ├── pricing.html         # Membership pricing
│   ├── css/style.css        # Global stylesheet
│   └── js/main.js           # Modal, validation, fetch logic
├── .env                     # Environment variables (see below)
├── server.js                # Express app entry point
└── package.json
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Edit the `.env` file in the project root. At minimum, set:

- `MONGO_URI` — your MongoDB connection string (local or Atlas)
- `PORT` — defaults to `5000`

### 3. Configure WhatsApp notifications

You have two options — pick ONE by setting `WHATSAPP_PROVIDER`:

**Option A — Twilio (default, `WHATSAPP_PROVIDER=twilio`)**

1. Create a free [Twilio](https://www.twilio.com/) account.
2. Activate the WhatsApp Sandbox under Messaging → Try it out → Send a WhatsApp message.
3. Set in `.env`:
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_WHATSAPP_NUMBER` (e.g. `whatsapp:+14155238886`)
   - `ADMIN_WHATSAPP_NUMBER` (the admin's number, e.g. `whatsapp:+919876543210`,
     and make sure that number has joined your Twilio sandbox)

**Option B — HTTP Gateway (UltraMsg / Whapi, `WHATSAPP_PROVIDER=gateway`)**

1. Sign up for a gateway like [UltraMsg](https://ultramsg.com/) and create an instance.
2. Set in `.env`:
   - `WHATSAPP_GATEWAY_URL` (your instance's `/messages/chat` endpoint)
   - `WHATSAPP_GATEWAY_TOKEN`
   - `WHATSAPP_GATEWAY_ADMIN_NUMBER` (admin's number, digits only, e.g. `919876543210`)

> Note: If WhatsApp credentials are missing or invalid, bookings will still
> save successfully — the notification step fails silently and is logged
> to the server console (`whatsappNotified: false` on the booking document).

### 4. Run MongoDB

Make sure MongoDB is running locally (`mongod`) or that your `MONGO_URI`
points to a working MongoDB Atlas cluster.

### 5. Start the server

```bash
# Production
npm start

# Development (auto-restart on changes via nodemon)
npm run dev
```

The site will be available at **http://localhost:5000**.

## API Reference

### `POST /api/bookings`

Creates a new booking and triggers a WhatsApp notification to the admin.

**Request body:**
```json
{
  "customerName": "Ravi Kumar",
  "phoneNumber": "+919876543210",
  "className": "HIIT",
  "slotTime": "Mon-Fri, 6:00 AM - 7:00 AM"
}
```

**Success response (201):**
```json
{
  "success": true,
  "message": "Booking successful!",
  "booking": { "...": "..." }
}
```

**Validation error response (400):**
```json
{
  "success": false,
  "message": "Validation failed. Please check your booking details.",
  "errors": ["Phone number must include a country code..."]
}
```

### `GET /api/bookings`

Returns all bookings, most recent first. Useful for building an admin
dashboard later.

### `GET /api/health`

Simple health-check endpoint returning `{ status: "ok", timestamp }`.
