# TableSpot | AI-Powered Real-Time Multi-Restaurant Table Booking Platform

> **SMIT Web and Mobile Application Assessment Project**  
> **Tech Stack:** MERN (MongoDB, Express, React, Node.js), Socket.io, Cloudinary CDN, Google Gemini AI, JWT, and Tailwind CSS.

---

## 🌟 Executive Summary & Problem Statement

Small and mid-sized restaurants frequently suffer from walk-in congestion, phone-tag reservation errors, double-bookings, no-shows, and lost revenue. **TableSpot** is a real-time multi-restaurant reservation platform that enables independent restaurants to list their venues, upload photography, configure table capacities, and process online reservations with **absolute zero double-bookings**.

---

## 🎯 Core Features & Requirements Matrix

| Requirement | Implementation Details | Status |
|---|---|---|
| **Role-Based JWT Auth** | Dual registration/login for **Customer** and **Restaurant Owner** with bcrypt password hashing and token expiration. | ✅ Complete |
| **Customer Flow** | Search & browse restaurants by cuisine/city/party size; inspect operating hours; pick date, time, and party size; view live available tables; submit bookings; view personal booking history; cancel reservations. | ✅ Complete |
| **Restaurant Owner Flow** | Create and edit restaurants; upload venue photos to Cloudinary CDN; configure table capacities & location types; view incoming booking queue; one-click Approve or Reject reservations. | ✅ Complete |
| **Cloudinary Integration** | Seamless image upload via `multer` + Cloudinary SDK (`upload_stream`), storing secure URLs and public IDs. Includes automatic local disk fallback for offline testing. | ✅ Complete |
| **Gemini AI Dining Concierge** | Live conversational assistant recommending matching restaurants from the database based on cuisine, location, and party size. **Strictly adheres to assessment rule: AI advises only and never creates or confirms bookings directly.** | ✅ Complete |
| **Real-Time Live Updates** | Socket.io event broadcasting: when a table is booked, availability updates dynamically for all users; when an owner approves/rejects, the customer is notified instantly. | ✅ Complete |
| **Double-Booking Concurrency Guard** | Two-tier atomic concurrency protection: (1) overlap interval query check, and (2) discrete 30-minute compound slot locks (`tableId`, `bookingDate`, `slot`). Simultaneous conflicting requests result in exactly one succeeding and the other receiving HTTP `409 Conflict`. | ✅ Complete |
| **Responsive Modern UI** | Mobile-first, responsive interface built with React 18, Vite, Tailwind CSS, and Lucide React icons. | ✅ Complete |

---

## 🔒 Most Important Technical Requirement: Double-Booking Prevention

The platform enforces concurrency protection against race conditions where two customers attempt to reserve the same table for overlapping time windows at the exact same millisecond:

1. **Overlap Calculation**:
   $$\text{Overlap} \iff (\text{startTime}_1 < \text{endTime}_2) \land (\text{endTime}_1 > \text{startTime}_2)$$
2. **Discrete 30-Minute Slot Locks (`TableSlotLock`)**:
   A reservation from `19:00` to `20:30` acquires atomic locks for slots: `["19:00", "19:30", "20:00"]`.
3. **Compound Unique Index**:
   MongoDB unique compound index: `{ tableId: 1, bookingDate: 1, slot: 1 }`.
4. **Collision Handling**:
   If an overlapping slot is already claimed, an atomic duplicate key violation (code `11000`) is triggered, rolling back partial operations and returning:
   ```json
   {
     "success": false,
     "statusCode": 409,
     "message": "This table has already been booked for an overlapping time slot. Please choose another table or time."
   }
   ```
5. **Automated Concurrency Test**:
   Execute `npm run test:concurrency` to fire two concurrent asynchronous requests at the exact same millisecond and verify the `201 Created` vs `409 Conflict` outcome.

---

## 🗄️ Database Collections

- **`Users`**: `name`, `email`, `passwordHash`, `phone`, `role` (`customer`, `owner`, `admin`), `createdAt`.
- **`Restaurants`**: `ownerId`, `name`, `description`, `cuisine`, `address`, `city`, `phone`, `openingTime`, `closingTime`, `imageUrl`, `imagePublicId`, `status`, `createdAt`.
- **`Tables`**: `restaurantId`, `tableNumber`, `capacity`, `locationType` (`indoor`, `outdoor`, `window`, `booth`, `rooftop`, `private`), `isActive`, `createdAt`.
- **`Bookings`**: `customerId`, `restaurantId`, `tableId`, `partySize`, `bookingDate`, `startTime`, `endTime`, `status` (`pending`, `confirmed`, `rejected`, `completed`, `cancelled`), `notes`, `rejectionReason`, `createdAt`.
- **`TableSlotLocks`**: `tableId`, `bookingDate`, `slot`, `bookingId`, `createdAt` (Unique index on `tableId + bookingDate + slot`).

---

## 👥 Demo Accounts (Pre-Seeded)

| Role | Email | Password |
|---|---|---|
| **Restaurant Owner** | `owner@tablespot.com` | `Password123!` |
| **Customer Diner 1** | `customer@example.com` | `Password123!` |
| **Customer Diner 2** | `john@example.com` | `Password123!` |
| **System Admin** | `admin@tablespot.com` | `Password123!` |

*(One-click quick-fill buttons are also provided directly on the Login screen for instant access.)*

---

## 🚀 Quick Start & Installation Instructions

### 1. Prerequisites
- **Node.js** (v18.0 or newer)
- **npm** (v9.0 or newer)
- **MongoDB** (Optional: local service, MongoDB Atlas URI, or embedded zero-config auto-fallback)

### 2. Install Dependencies
From the repository root:
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install --legacy-peer-deps
```

### 3. Environment Configuration
Inspect or edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/restaurant_booking
JWT_SECRET=supersecret_restaurant_jwt_key_2026_xyz

# Gemini AI (Optional - Heuristic recommendation engine runs automatically if omitted)
GEMINI_API_KEY=YOUR_GEMINI_API_KEY

# Cloudinary (Optional - Automatic local disk image storage runs if omitted)
CLOUDINARY_CLOUD_NAME=YOUR_CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY=YOUR_CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET=YOUR_CLOUDINARY_API_SECRET

CLIENT_URL=http://localhost:5173
```

### 4. Run Automated Concurrency Double-Booking Test
```bash
cd server
npm run test:concurrency
```
*Output: Verifies simultaneous race condition resulting in 1 succeeded (201) and 1 rejected (409).*

### 5. Start Backend Server
```bash
cd server
npm run dev
```
Backend API will start at: `http://localhost:5000` (Health check: `http://localhost:5000/api/health`)

### 6. Start Frontend Web App
In a new terminal window:
```bash
cd client
npm run dev
```
Open your browser at: `http://localhost:5173`

---

## 🧪 Verification & Demonstration Walkthrough

1. **AI Concierge**: Click the **Gemini AI Assistant** button in the navbar. Try prompts like *"Italian pasta for 4 guests"* or *"Rooftop steakhouse for 2"*. The AI queries live MongoDB restaurants and outputs matching recommendations. Click **Book Table** to navigate directly.
2. **Customer Booking**:
   - Choose a date, start time, and party size.
   - The interactive table grid updates live, displaying which tables can accommodate the party size and are free.
   - Click an available table (e.g. `T2 - Bistro Center`) and click **Confirm & Lock Table**.
   - Reservation is stored in `pending` state and slot locks are acquired.
3. **Double-Booking Collision Check**:
   - In another browser tab (or incognito), attempt to book the exact same table for an overlapping time slot (e.g. 30 minutes later).
   - The system intercepts the collision, prevents database write, and returns a clear `409 Conflict` notice.
4. **Owner Management**:
   - Log in as Owner (`owner@tablespot.com` / `Password123!`).
   - Navigate to **Booking Requests**: See the incoming request in real-time.
   - Click **Approve Booking**: The customer's booking status changes to `confirmed` in real-time.
   - Navigate to **My Restaurants**: View listed restaurants, edit details, or add a new restaurant with photo upload.
   - Navigate to **Tables**: Manage table inventory, seating capacities, and active/inactive status.
