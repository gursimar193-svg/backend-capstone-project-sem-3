# Pulse Event — Stand-Up Shows, Movies & Event Ticket Booking System (MERN Capstone)

**Theme Selected:** Theme 6 — Event Management & Ticket Booking System  
**Tech Stack:** MongoDB, Express.js, React.js (Vite), Node.js (MERN Stack)

---

## 1. Project Overview

**Pulse Event** is a full-stack Event, Stand-Up Comedy & Movie Ticket Booking web application built with the MERN stack. It separates the **Backend REST API** (`backend/`) and **Frontend SPA** (`frontend/`) cleanly while connecting them via JWT authentication, role-based authorization (`user` and `organizer`), atomic MongoDB seat reservations, and interactive UI dashboards.

### Core Features (PDF Requirements)
- **User & Organizer Authentication:** Signup, login, logout, profile management, JWT + HTTP-only cookie authentication, and bcrypt password hashing.
- **Role-Based Access Control:** Separate attendee (`user`) and `organizer` experiences and protected API endpoints.
- **Event Management (CRUD):** Organizers can create, update, delete/soft-cancel events with validation.
- **Search, Filter & Sort:** Search by keyword/venue/tags, filter by category, city, and max price, and sort by date, price, or rating.
- **Ticket Booking & Atomic Seat Control:** Concurrency-safe seat reservation preventing overbooking, plus instant booking history.
- **Booking Cancellation:** Attendees can cancel confirmed (non-checked-in) tickets, automatically restoring seats back to the event inventory.
- **Organizer Dashboard & Attendee Management:** Revenue & occupancy metrics, attendee list per event, and check-in controls.

### Meaningful Extra Features (Beyond Minimum Requirements)
1. **Standard & VIP Ticket Tiers + Digital QR E-Ticket Pass:** Instant unique booking codes (`EP-XXXXXX`), deterministic SVG QR pass modal, and print/PDF support.
2. **Server-Validated Promo / Discount Codes:** Organizers can configure event promo codes (e.g., `EARLY20`), automatically validated and discounted at checkout.
3. **Attendee Verification & CSV Export:** Organizers can verify passes by booking code at the gate and export attendee lists as CSV.
4. **Event Reviews, Ratings & Wishlist Bookmarks:** Authenticated users can bookmark favorite events and post 1–5 star reviews that dynamically update event ratings.

---

## 2. Project Structure (Separated Frontend & Backend)

```text
capstone project backend/
├── backend/                     # Node.js + Express.js + MongoDB REST API
│   ├── config/db.js             # Mongoose connection helper
│   ├── controllers/             # Auth, Event, and Booking business logic
│   ├── middleware/              # JWT auth, role guard, validation, error handler
│   ├── models/                  # User, Event, Booking, Review schemas
│   ├── routes/                  # /api/auth, /api/events, /api/bookings
│   ├── seed/seedData.js         # Demo users, events, bookings, reviews seeder
│   ├── server.js                # Express app entry point
│   ├── .env.example             # Environment variable template
│   └── package.json
├── frontend/                    # React.js + Vite SPA
│   ├── src/
│   │   ├── api/client.js        # Axios client with JWT interceptor
│   │   ├── components/          # Navbar, Footer, EventCard, TicketPassModal, ProtectedRoute
│   │   ├── context/             # AuthContext, ToastContext
│   │   ├── pages/               # Home, EventDetails, MyTickets, SavedEvents, OrganizerDashboard, Login, Register, Profile
│   │   └── utils/               # Category gradients, formatters, QR matrix generator
│   ├── vite.config.js           # Dev proxy (/api -> http://localhost:5000)
│   └── package.json
├── .vscode/                     # VS Code tasks, debugger config, settings
├── eventpulse.code-workspace    # Multi-root VS Code workspace separating Backend & Frontend
├── package.json                 # Root scripts (npm run dev runs both servers)
└── README.md
```

---

## 3. Database Schema (MongoDB / Mongoose)

- **`User`**: `name`, `email` (unique), `password` (bcrypt hashed), `role` (`user` | `organizer`), `phone`, `organization`, `savedEvents` (`[ObjectId -> Event]`)
- **`Event`**: `title`, `description`, `category`, `date`, `time`, `venue`, `city`, `price`, `vipPrice`, `totalSeats`, `availableSeats`, `tags`, `promoCode`, `promoDiscountPercent`, `status`, `organizer` (`ObjectId -> User`), `averageRating`, `reviewCount`
- **`Booking`**: `bookingCode` (`EP-XXXXXX`), `event` (`ObjectId -> Event`), `user` (`ObjectId -> User`), `attendeeName`, `attendeeEmail`, `ticketTier` (`standard` | `vip`), `quantity`, `unitPrice`, `discountAmount`, `totalAmount`, `promoApplied`, `status` (`confirmed` | `cancelled`), `checkedIn`, `checkedInAt`
- **`Review`**: `event` (`ObjectId -> Event`), `user` (`ObjectId -> User`), `rating` (1–5), `comment` (unique per user+event)

---

## 4. REST API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register user or organizer |
| POST | `/api/auth/login` | Public | Authenticate & issue JWT |
| POST | `/api/auth/logout` | Public | Clear session cookie |
| GET | `/api/auth/me` | Protected | Get logged-in user + saved events |
| PUT | `/api/auth/me` | Protected | Update profile |
| POST | `/api/auth/saved-events/:eventId` | Protected | Toggle saved event bookmark |

### Events (`/api/events`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/events` | Public | Search, filter, sort, paginate events |
| GET | `/api/events/meta/categories` | Public | Categories & active cities |
| GET | `/api/events/:id` | Public | Single event + reviews |
| GET | `/api/events/organizer/my-events` | Organizer | Organizer's events & revenue stats |
| POST | `/api/events` | Organizer | Create new event |
| PUT | `/api/events/:id` | Organizer Owner | Update event details |
| DELETE | `/api/events/:id` | Organizer Owner | Delete or cancel event |
| POST | `/api/events/:id/reviews` | Protected | Add/update review & rating |

### Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/bookings` | Protected | Book tickets (atomic seat decrement + promo check) |
| GET | `/api/bookings/my` | Protected | Logged-in user's booking history |
| GET | `/api/bookings/:id` | Owner / Organizer | Single booking / pass details |
| PATCH | `/api/bookings/:id/cancel` | Booking Owner | Cancel booking & restore seats |
| GET | `/api/bookings/event/:eventId/attendees` | Organizer Owner | Attendee list & stats |
| PATCH | `/api/bookings/:id/checkin` | Organizer Owner | Toggle attendee check-in |
| POST | `/api/bookings/verify-code` | Organizer Owner | Verify & check-in by booking code |

---

## 5. Setup & Running Locally

### Prerequisites
- Node.js v18+ and npm
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI in `backend/.env`)

### Run Both Servers Together
```bash
npm run install:all
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000/api/health`

### Run Backend & Frontend Separately
Terminal 1 (Backend):
```bash
cd backend
npm install
npm run dev
```
Terminal 2 (Frontend):
```bash
cd frontend
npm install
npm run dev
```

### Demo Credentials (Auto-seeded on first run)
- **Attendee Account:** `student@pulseevent.com` / `Password123!`
- **Organizer Account:** `organizer@pulseevent.com` / `Password123!`

### Launch Live Website in Chrome from VS Code
1. Open the project folder in VS Code (`C:\Users\Simar\Desktop\capstone project backend`).
2. Press **`Ctrl + F5`** (or **Run → Run Without Debugging**).
3. VS Code automatically builds `frontend/dist`, starts `backend/server.js`, and opens Google Chrome at **`http://localhost:5000`** with the full live **Pulse Event** website.

---

## 6. Deployment Guide (Live Submission)
1. **Database:** Create a free MongoDB Atlas cluster and copy the connection string into `MONGO_URI`.
2. **Backend (Render / Railway):** Deploy the `backend/` folder with build command `npm install` and start command `npm start`, setting `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` (your deployed frontend URL).
3. **Frontend (Vercel / Netlify):** Deploy the `frontend/` folder with build command `npm run build`, output directory `dist`, and `VITE_API_URL=https://your-backend-url/api`.
