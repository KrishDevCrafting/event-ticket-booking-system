# StagePass — Event Ticket Booking System (Incubyte TDD Kata)

A full-stack, concurrency-safe **Event Ticket Booking System** built using **strict Red → Green → Refactor Test-Driven Development (TDD)** with Node.js, Express, TypeScript, PostgreSQL, Prisma, React, Vite, and Tailwind CSS v4.

- **Live Production App (Vercel Services Beta + Prisma Postgres):** https://event-ticket-booking-system-umber.vercel.app
- **Demo Accounts:** `krish@eventbook.com` / `User@123` (`USER`) · `admin@eventbook.com` / `Admin@123` (`ADMIN`) (also available via 1-click fill buttons on `/login`)

---

## Key Features & Business Rules

### Authentication & Role-Based Access Control
- **Register & Login** (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`) with normalized lowercase emails, `bcryptjs` password hashing, and JWT Bearer tokens.
- Supports `USER` (default) and `ADMIN` roles enforced by `authenticate` and `requireAdmin` middlewares.

### Events Management & Search
- **Admin CRUD** (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`) restricted to `ADMIN` users (`401`/`403` otherwise).
- Unique `eventCode` constraint (`409 Conflict` on duplicate).
- **Booked-seat invariant on updates:** Updating `totalSeats` recalculates `availableSeats` based on already booked seats and rejects lowering `totalSeats` below booked capacity (`400 Bad Request`).
- **Public Catalog & Multi-Filter Search** (`GET /api/events`, `GET /api/events/:id`, `GET /api/events/search`):
  - Case-insensitive partial filtering by `name`, `venue`, and `category`.
  - Inclusive date range (`startDate`, `endDate`, supporting both ISO timestamps and `YYYY-MM-DD`).
  - Inclusive price range (`minPrice`, `maxPrice`) with inverted-range validation (`400`).

### Concurrency-Safe Bookings & Cancellations
- **Book Seats** (`POST /api/events/:id/book`):
  - Blocks bookings for past/started events (`400`) or insufficient seat counts (`409`).
  - Executes inside a PostgreSQL `$transaction` using conditional row-level decrement (`availableSeats >= seats`), preventing overselling under concurrent requests.
  - Persists **`ticketPrice`** and **`totalAmount` snapshots** at booking time so later price updates by an Admin do not alter historical booking receipts.
- **Expand Capacity** (`POST /api/events/:id/add-seats`, Admin only): Atomically increments both `totalSeats` and `availableSeats`.
- **My Bookings** (`GET /api/bookings/me`): Lists only the authenticated user's bookings with event metadata and locked price snapshots.
- **Cancel Booking** (`POST /api/bookings/:id/cancel`):
  - Enforces **owner-only** authorization (`403`, even against non-owning Admins).
  - Requires cancellation **before the event starts** (`400` otherwise).
  - Prevents **double cancellation** sequentially and concurrently (`409`) via conditional update inside `$transaction`, returning `seatsBooked` back to `event.availableSeats` exactly once.

### Frontend SPA (StagePass Dual-Theme UI)
- Dual **Light (Sage & Emerald)** and **Dark (Forest & Mint)** theme with `localStorage` persistence (`stagepass-theme`), styled with **Sora**, **Public Sans**, and **Fira Code** typography and curated 16:9 HD WebP stage photography (`frontend/public/images/`).
- **Events Dashboard:** Featured event spotlight, quick search bar, category filter chips, multi-field search/filter form, CSS scroll-driven / `IntersectionObserver` reveal animations, and event cards that disable booking cleanly for **Sold Out** and **Past** events.
- **Accessible Native `<dialog>` Modals:** Built with Modern Web Guidance patterns (`showModal()`, `closedby="any"` + fallback, keyboard/screen-reader focus containment) for the `+/-` ticket stepper booking modal, cancellation confirmation, and Admin event management.
- **Admin Event Console (`/admin`):** Create, Edit, Delete events and Add Seats with in-dialog error reporting.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Node.js 22, Express 5, TypeScript 5.9, Prisma 6.19, PostgreSQL, Zod, bcryptjs, jsonwebtoken, Helmet, CORS |
| **Backend Testing** | Jest 30, ts-jest, Supertest 7 (integration tests against isolated PostgreSQL test DB) |
| **Frontend** | React 19, TypeScript 5.9, Vite 8, Tailwind CSS v4, React Router 7, Lucide Icons |
| **Frontend Testing** | Vitest 5, React Testing Library, User Event, jsdom |

---

## Screenshots

### Events Dashboard — Light Mode
![StagePass Events Dashboard in Light Mode](docs/screenshots/events-light.png)

### Events Dashboard — Dark Mode
![StagePass Events Dashboard in Dark Mode](docs/screenshots/events-dark.png)

### Booking Modal (`+/-` Stepper & Live Total)
![Booking Modal with Ticket Stepper](docs/screenshots/booking-modal.png)

### My Bookings & Price-Locked Receipts
![My Bookings View](docs/screenshots/my-bookings.png)

### Admin Event Console
![Admin Event Console](docs/screenshots/admin-console.png)

---

## API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register `USER` or `ADMIN` and issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and issue JWT |
| `GET` | `/api/auth/me` | Authenticated | Fetch current authenticated user profile |
| `GET` | `/api/events` | Public | List events sorted chronologically (supports `?upcoming=true`) |
| `GET` | `/api/events/search` | Public | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `GET` | `/api/events/:id` | Public | Fetch single event details |
| `POST` | `/api/events` | `ADMIN` | Create event with unique `eventCode` |
| `PUT` | `/api/events/:id` | `ADMIN` | Update event details & seat capacity |
| `DELETE` | `/api/events/:id` | `ADMIN` | Delete event |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets atomically (`{ tickets }`, also accepts `{ seats }`) with price snapshot |
| `POST` | `/api/events/:id/add-seats` | `ADMIN` | Add seats (`{ seats }`) to `totalSeats` & `availableSeats` |
| `GET` | `/api/bookings/me` | Authenticated | List current user's bookings with event info |
| `POST` | `/api/bookings/:id/cancel` | Booking Owner | Cancel before event starts & return seats |

---

## Local Setup & Run Instructions

### 1. Prerequisites
- **Node.js** `>= 22` and **npm**
- **PostgreSQL** running locally on port `5432`

### 2. Create PostgreSQL Databases
```bash
sudo -u postgres psql -c "CREATE USER krish WITH SUPERUSER PASSWORD 'postgres';"
createdb event_booking_dev
createdb event_booking_test
```

### 3. Configure & Run Backend
```bash
cd backend
npm install
cp .env.example .env
# Create .env.test pointing to event_booking_test
cp .env.example .env.test
```
Update `DATABASE_URL` in `backend/.env.test` to `event_booking_test`, then run migrations, seed demo data, and start the server:
```bash
npx prisma migrate dev
npm run prisma:migrate:test
npm run prisma:seed
npm run dev
```
Backend runs at `http://localhost:4000`.

### 4. Configure & Run Frontend
```bash
cd ../frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:4000`.

### Demo Accounts (Seeded by `npm run prisma:seed`)
*(Also available via 1-click **Fill Demo User** / **Fill Demo Admin** buttons on `/login`)*
- **Attendee (`USER`):** `krish@eventbook.com` / `User@123`
- **Organizer (`ADMIN`):** `admin@eventbook.com` / `Admin@123`

---

## Architecture & Concurrency Design

StagePass runs as a unified **Vercel Services** deployment (`vercel.json`): the React SPA (`frontend/`) handles `/` and client routes while Express (`backend/src/app.ts`) handles `/api/*` backed by **Prisma Postgres** (`DATABASE_URL_POOLED` at runtime via PgBouncer; direct `DATABASE_URL` for Prisma migrations).

```mermaid
sequenceDiagram
    autonumber
    actor UserA as Concurrent User A
    actor UserB as Concurrent User B
    participant API as Express API (/api/events/:id/book)
    participant DB as PostgreSQL ($transaction)

    par Concurrent Requests for Last 3 Seats
        UserA->>API: POST { tickets: 2 }
        UserB->>API: POST { tickets: 2 }
    end

    API->>DB: BEGIN TRANSACTION + Verify eventDate > NOW()
    API->>DB: UPDATE events SET availableSeats = availableSeats - 2<br/>WHERE id = :id AND availableSeats >= 2
    DB-->>API: User A updates 1 row (availableSeats: 3 -> 1)
    DB-->>API: User B updates 0 rows (guard rejects)
    API->>DB: User A: INSERT Booking (ticketPrice snapshot, CONFIRMED) & COMMIT
    API-->>UserA: 201 Created (Booking Receipt)
    API-->>UserB: 409 Conflict ("Only 1 seat(s) remaining")
```

---

## Automated Test & Coverage Report

GitHub Actions CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) continuously runs PostgreSQL migrations, the full backend integration suite, and the frontend suite on every push to `main`.

### Backend Integration Suite (`cd backend && npm run test:coverage`)
- **9 / 9 test suites passed · 64 / 64 tests passed** (executed against PostgreSQL `event_booking_test`):
  - `tests/auth.register.test.ts` (7 tests)
  - `tests/auth.login.test.ts` (8 tests)
  - `tests/events.crud.test.ts` (14 tests — includes `?upcoming=true` & booked-seat capacity invariants)
  - `tests/events.search.test.ts` (11 tests)
  - `tests/bookings.book-and-seats.test.ts` (11 tests — includes `{ tickets }` / `{ seats }` validation, concurrent `Promise.all` oversell protection & price snapshot invariance)
  - `tests/bookings.me-and-cancel.test.ts` (7 tests — includes concurrent double-cancel protection & pre-event cutoff)
  - `tests/health.test.ts` (2 tests)
  - `tests/runtime-config.test.ts` (3 tests — Vercel Express default export, CORS merging, Prisma pooled DB selection)
  - `tests/bootstrap.test.ts` (1 integration test — empty-DB idempotent seeding without overwriting later edits)
- **Code Coverage:** **96.26% Statements** | **81.54% Branches** | **100% Functions** | **96.23% Lines** (`bookings` module at **98.75% Statements / 100% Functions**, `events` at **98.42% Statements / 100% Functions**).

### Frontend Component & Flow Suite (`cd frontend && npm test`)
- **6 / 6 test files passed · 21 / 21 tests passed**:
  - `src/tests/auth.test.tsx` (4 tests)
  - `src/tests/events-and-booking.test.tsx` (3 tests)
  - `src/tests/bookings-and-admin.test.tsx` (2 tests)
  - `src/tests/theme-and-stagepass.test.tsx` (5 tests — dual theme persistence, category chips, ticket stepper, Hero flagship spotlight & venue datalist)
  - `src/tests/scroll-animations.test.tsx` (3 tests — `IntersectionObserver` scroll reveals, reduced-motion safety, scroll progress fallback)
  - `src/tests/stagepass-artwork.test.tsx` (4 tests — 12 unique 16:9 WebP photographs with zero repetition, `fetchPriority="high"` hero LCP vs lazy grid cards, error fallback)

---

## My AI Usage

- **Tools Used:** **Antigravity (Gemini)** as an interactive pair-programming partner across backend architecture, TDD test generation, frontend implementation, and browser verification, along with **Stitch** to design the dual-theme **StagePass** visual system (`stitch_modern_dual_theme_ui.zip`) and **Modern Web Guidance** for native `<dialog>`, form accessibility, and autofill best practices.
- **How AI Helped:**
  - Enforced strict **Red → Green → Refactor** commit sequencing from commit #1 (`test:` failing against PostgreSQL → `feat:` minimal pass → `refactor:` clean helper/component extraction), adding `Co-authored-by: Antigravity <antigravity@users.noreply.github.com>` after two blank lines (`--cleanup=verbatim`) on every AI-assisted commit.
  - Generated integration tests for edge cases including concurrent booking races, concurrent double-cancellations, `ticketPrice` snapshots, booked-seat preservation on event updates, and idempotent serverless DB bootstrapping.
  - Accelerated the full **StagePass** React + Tailwind CSS v4 dual-theme migration while preserving all existing accessibility semantics and test coverage.
- **Human Review, Debugging & Interventions:**
  - Configured local PostgreSQL roles/databases (`event_booking_dev` and `event_booking_test`), provisioned **Prisma Postgres** via Vercel Marketplace, linked the GitHub integration, and authorized Vercel CLI deployments.
  - Selected TypeScript + exact package versions after catching Prisma 8 RC / TypeScript 7 peer-dependency mismatches.
  - Manually tested the running application in Chrome, raised UX questions (such as diagnosing viewport fit vs mouse scrolling on `/register`), and selected the custom **StagePass** emerald/coral dual-theme UI.
  - Verified fixes caught during TDD & browser testing (controlled numeric seat clearing in `BookingModal`, top-layer in-dialog errors in `AdminEventFormModal`, Tailwind v4 `@custom-variant dark` class configuration, and hiding the featured spotlight during active searches).
- **Full Raw AI Chat Exports (`prompts/`):** See [prompts/](prompts/) for the unedited `.jsonl` session logs (with only credentials, personal info, and local paths redacted per policy), alongside the milestone index in [docs/AI_PROMPTS_TRANSCRIPT.md](docs/AI_PROMPTS_TRANSCRIPT.md).

