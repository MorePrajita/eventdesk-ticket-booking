# EventDesk — Full-Stack Event Ticket Booking System

A full-stack Event Ticket Booking application built with Test-Driven Development (TDD), featuring a layered Node.js/Express/MongoDB backend and a React/TypeScript/Tailwind CSS frontend.

- **Figma Design:** `https://www.figma.com/design/cY3TNv2jLeUyJ4WsJQWXxN/EventTrack?node-id=0-1&t=J1KW4TCqeqUv2ouO-1`

## Tech Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **Backend:** Node.js, Express, TypeScript, Mongoose (MongoDB)
- **Authentication & Security:** JWT (HS256), `scrypt` password hashing, Role-Based Access Control (`USER` / `ADMIN`)
- **Testing:** Vitest, Supertest

## Features

### Attendee (`USER`)
- Browse and search upcoming events with live seat availability
- View detailed event pages and reserve tickets with real-time total calculation
- View personal bookings (`/bookings/me`) and cancel confirmed bookings (automatically restoring event seats)

### Organizer (`ADMIN`)
- Create and publish new events (`/admin/events/new`)
- View revenue, ticket sales, event occupancy rates, and registered users (`/admin/dashboard`)
- Inspect all bookings across events with event filters (`/admin/bookings`)
- Automatic admin promotion on startup/registration via `ADMIN_EMAIL`

## Architecture

The backend follows a dependency-injected layered architecture:

```text
Routes -> Controllers -> Services -> Repositories -> MongoDB Models

```

* **Atomic Seat Inventory:** Ticket bookings and cancellations use MongoDB `findOneAndUpdate` with `$inc` to prevent overbooking race conditions.
* **Server-Side Pricing:** Ticket totals are computed strictly on the server (`event.price * quantity`).

## Project Structure

```text
├── backend/
│   ├── src/
│   │   ├── middleware/       # JWT auth & role guards
│   │   ├── modules/          # auth, events, bookings, admin
│   │   ├── utils/            # Custom AppError hierarchy
│   │   ├── app.ts
│   │   └── server.ts
│   └── tests/                # Vitest + Supertest integration suites
├── frontend/
│   └── src/
│       ├── api/              # Typed REST API clients
│       ├── components/       # Navbar, EventCard
│       ├── context/          # AuthContext (JWT session state)
│       ├── pages/            # Landing, Catalog, EventDetail, Auth, MyBookings, Admin views
│       └── types/
└── prompts/                  # AI-assisted development logs

```

## Getting Started

### Prerequisites

* Node.js (v20+)
* MongoDB (local instance or MongoDB Atlas URI)

### 1. Backend Setup

```bash
cd backend
npm install

```

Create `backend/.env`:
> **Testing the Admin Panel:** Set `ADMIN_EMAIL` in `backend/.env` to any email address you want to test with, start the backend, and register/sign in with that email on the frontend—it will automatically be promoted to `ADMIN`.

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/eventdesk
JWT_SECRET=your_super_secret_jwt_key
ADMIN_EMAIL=admin@example.com

```

Run tests and start the server:

```bash
npx vitest run
npm run dev

```

### 2. Frontend Setup

```bash
cd frontend
npm install

```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000

```

Start the development server:

```bash
npm run dev

```

Open `http://localhost:5173` in your browser.

## API Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/events` | Public | List all events |
| `GET` | `/api/events/:id` | Public | Get single event details |
| `POST` | `/api/events` | `ADMIN` | Create a new event |
| `POST` | `/api/bookings` | Authenticated | Book tickets for an event |
| `GET` | `/api/bookings/me` | Authenticated | Get current user's bookings |
| `PATCH` | `/api/bookings/:id/cancel` | Owner | Cancel a booking and restore seats |
| `GET` | `/api/admin/overview` | `ADMIN` | Get revenue, occupancy stats, and users |
| `GET` | `/api/admin/bookings` | `ADMIN` | Get all bookings roster |

## Test Report

All backend unit and integration test suites pass via Vitest (`npx vitest run`):

```text
 RUN  v2.1.9

 ✓ tests/auth.test.ts (12)
 ✓ tests/bookings.test.ts (4)
 ✓ tests/events.test.ts (5)

 Test Files  3 passed (3)
      Tests  21 passed (21)

* 
## My AI Usage

* **Tools Used:** Gemini (for UI/UX system planning, TDD backend & React frontend implementation, debugging, and documentation).
* **How AI Was Used:** Used iteratively to scaffold the layered Express/TypeScript backend with Vitest/Supertest tests, implement React + Tailwind pages following the Figma design tokens, add `ADMIN_EMAIL` auto-promotion and admin analytics/bookings views, and structure commits with `Co-authored-by` trailers. All full, unedited session logs are stored in `prompts/`.
* **Reflection:** Breaking work into small, test-verified steps kept generated code aligned with the architecture, while manual verification caught route-mounting and environment variable mismatches early.