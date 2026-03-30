# TicketHub v1 — Implementation Plan

## Stack Decisions

| Decision | Choice |
|---|---|
| Package manager | pnpm |
| Seat map layout | Theater rows (A–J, seats 1–12, screen at top) |
| Admin registration | Open registration at `/admin/register` |
| Testing framework | Vitest |

---

## Phase 1 — Foundation

Goal: Runnable project with database schema, seed data, and auth configured.

### Tasks

- [ ] Bootstrap Next.js app with App Router, TypeScript, Tailwind CSS
  ```bash
  pnpm create next-app@latest tickethub --typescript --tailwind --app --src-dir --import-alias "@/*"
  ```
- [ ] Install dependencies
  ```bash
  pnpm add drizzle-orm @supabase/supabase-js @supabase/ssr
  pnpm add -D drizzle-kit vitest @vitejs/plugin-react vite-tsconfig-paths
  ```
- [ ] Initialize Shadcn UI (`pnpm dlx shadcn@latest init`)
- [ ] Configure Tailwind with brand color `#eb4e62` in `tailwind.config.ts`
- [ ] Add `drizzle.config.ts` pointing to `src/db/schema.ts`
- [ ] Define Drizzle schema in `src/db/schema.ts`:
  - `master_events` — global event catalog
  - `venues` — per-admin venue
  - `showtimes` — venue-specific scheduled instances
  - `seats` — physical seats per venue (rows A–J, 1–12)
  - `showtime_seats` — per-showtime seat availability
  - `bookings` — booking transaction records
  - `booking_seats` — seats within a booking
- [ ] Add pnpm scripts: `db:generate`, `db:push`, `db:seed`
- [ ] Push schema to Supabase (`pnpm db:push`)
- [ ] Write `src/db/seed.ts`:
  - 4+ cities: Kochi, Mumbai, Delhi, Bangalore
  - 10+ master events across all 6 categories (Movies, Concerts, Comedy, Sports, Theatre, Art)
  - 6+ venues spread across cities (at least 1 per city)
  - Showtimes for each city/venue combination
  - 1 seeded admin user with a venue
  - Pre-booked seats on at least one showtime
- [ ] Configure Supabase Auth helpers in `src/lib/supabase/`
  - `server.ts` — server-side client (cookies)
  - `browser.ts` — browser client
  - `middleware.ts` — session refresh helper

### Acceptance

- `pnpm db:push` succeeds
- `pnpm db:seed` populates all tables
- `pnpm dev` starts without errors

---

## Phase 2 — Public Discovery

Goal: Homepage, city selector, search, and event details pages fully functional with real data.

### Tasks

- [ ] Create root layout with `<Header>` component
  - TicketHub logo (brand color)
  - City selector button → modal showing seeded cities
  - Search icon/trigger
  - Sign-in button → `/auth/signin`
- [ ] Store selected city in a cookie (default: Kochi)
- [ ] Home page (`src/app/(public)/page.tsx`):
  - Hero banner: "What's happening in {City}"
  - Featured events section (curated subset)
  - Category filter chips (Movies, Concerts, Comedy, Sports, Theatre, Art)
  - Event grid filtered by selected city
- [ ] Search interaction (inline or modal):
  - **Default state:** search input + category chips + trending events for city
  - **Active state (on typing):** live results queried from `master_events` filtered by city relevance
- [ ] Event details page (`src/app/(public)/events/[slug]/page.tsx`):
  - Event poster, title, category, duration, synopsis
  - Date picker showing available showtime dates
  - Venues in selected city for the chosen date
  - Time chips per venue
  - "Book Now" CTA → booking flow
- [ ] Public sign-in / sign-up pages at `/auth/signin` and `/auth/signup`

### Acceptance

- City switching updates the event grid and hero text
- Event details shows only venues/times in the selected city
- Search returns relevant results as user types

---

## Phase 3 — Booking Flow

Goal: End-to-end seat selection → fake payment → confirmation.

### Tasks

- [ ] Seat map page (`src/app/(public)/booking/[showtimeId]/seats/page.tsx`):
  - Screen visual at top
  - Rows A–J, seats 1–12 per row
  - Color states: available (white), booked (gray/disabled), selected (brand color)
  - Selecting a booked seat is prevented
  - Counter showing selected count (max 4)
  - "Proceed" button enabled only when ≥1 seat selected
- [ ] Frontend 4-ticket limit: disable additional seat selection at 4
- [ ] Booking summary page (or modal):
  - Selected seats list
  - Price breakdown (regular vs premium tiers if applicable)
  - Total amount
  - "Pay" button
- [ ] Fake payment flow:
  - Show loading state (spinner, "Processing payment…")
  - Resolve after ~1.5s
  - On success: call `POST /api/bookings`
- [ ] `POST /api/bookings` route (`src/app/api/bookings/route.ts`):
  - Validate user is authenticated
  - Validate seat count ≤ 4
  - Validate all seats are still available (re-check in DB)
  - Create `bookings` record
  - Create `booking_seats` records
  - Update `showtime_seats` status to `booked`
  - Return booking confirmation
- [ ] Confirmation page:
  - Mock digital ticket UI
  - Event name, venue, date/time, seat list, booking ID
  - Option to go back to home

### Acceptance

- Cannot select more than 4 seats (frontend and backend both block it)
- Booked seats are visually marked and non-selectable
- After successful booking, previously selected seats show as booked for that showtime
- Confirmation page shows correct booking details

---

## Phase 4 — Admin Flow

Goal: Admin auth, venue onboarding, and search-first showtime creation.

### Tasks

- [ ] Admin sign-in page (`src/app/admin/login/page.tsx`)
- [ ] Admin registration page (`src/app/admin/register/page.tsx`)
- [ ] `src/middleware.ts` — protect all `/admin/*` routes:
  - Redirect unauthenticated users to `/admin/login`
  - Verify user has admin role (via profile or custom claim)
- [ ] Admin onboarding page (`src/app/admin/onboarding/page.tsx`):
  - Form: venue name, city (dropdown from seeded cities), address
  - Creates a `venues` record linked to `auth.uid()`
  - Redirect to dashboard on success
- [ ] Admin dashboard (`src/app/admin/dashboard/page.tsx`):
  - Shows venue name and details
  - Lists existing showtimes with event name, date, time
  - Link to "Add Showtime"
- [ ] Add Showtime page (`src/app/admin/showtimes/new/page.tsx`) — **search-first flow**:
  1. Search input queries `master_events` catalog
  2. Results list with "Select" buttons
  3. If no match: "Create New Event" button → inline form (title, category, description, poster URL, duration)
  4. After selecting/creating master event: showtime form (date, start time, pricing)
  5. Creates `showtime` record scoped to admin's venue
- [ ] All admin DB queries must filter by `venue.admin_user_id = auth.uid()`

### Acceptance

- Non-admin users cannot access `/admin/*`
- Admin sees only their own venue and showtimes
- Search-first flow prevents duplicate master events
- New showtime appears in dashboard after creation

---

## Phase 5 — Validation

Goal: Verify all 11 SRS acceptance scenarios pass.

### Tasks

- [ ] Run through all 11 validation scenarios from SRS §17:
  1. Public user selects city → sees city-relevant events
  2. Event details shows only city-filtered venues/showtimes for selected date
  3. Cannot select more than 4 seats
  4. Cannot select already-booked seats
  5. Successful fake payment creates booking and marks seats unavailable
  6. Admin authenticates via `/admin` routes
  7. Admin creates/completes venue profile
  8. Admin searches and reuses existing master event
  9. Admin creates new master event when not found
  10. Admin creates showtime for own venue
  11. Admin cannot manage another admin's venue in normal flow
- [ ] Write Vitest unit tests in `src/__tests__/`:
  - `ticket-limit.test.ts` — validates 4-seat enforcement logic
  - `seat-availability.test.ts` — checks available seat query
  - `tenant-isolation.test.ts` — verifies admin queries are scoped to own venue
- [ ] Fix any blocking issues found during validation

### Acceptance

All 11 SRS completion criteria from §16 pass.
