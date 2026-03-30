# TicketHub v1 — Architecture Reference

## Application Shape

Single Next.js App Router application. Two product areas share one codebase:

- **Public app** — event discovery, event details, booking flow
- **Admin app** — venue management and showtime creation under `/admin`

Do not split into a monorepo or multiple apps.

---

## Directory Structure

```
tickethub/
├── src/
│   ├── app/
│   │   ├── (public)/                     # Route group — public-facing pages
│   │   │   ├── layout.tsx                # Public layout (Header + Footer)
│   │   │   ├── page.tsx                  # Home page
│   │   │   ├── events/
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx          # Event details page
│   │   │   ├── booking/
│   │   │   │   └── [showtimeId]/
│   │   │   │       ├── seats/
│   │   │   │       │   └── page.tsx      # Seat map selection
│   │   │   │       └── confirmation/
│   │   │   │           └── page.tsx      # Booking confirmation / ticket
│   │   │   └── auth/
│   │   │       ├── signin/page.tsx       # Public sign-in
│   │   │       └── signup/page.tsx       # Public sign-up
│   │   ├── admin/                        # Admin area (protected by middleware)
│   │   │   ├── layout.tsx                # Admin shell layout
│   │   │   ├── login/page.tsx            # Admin sign-in
│   │   │   ├── register/page.tsx         # Admin registration (open)
│   │   │   ├── onboarding/page.tsx       # Venue profile setup
│   │   │   ├── dashboard/page.tsx        # Venue overview + showtime list
│   │   │   └── showtimes/
│   │   │       └── new/page.tsx          # Search-first showtime creation
│   │   └── api/
│   │       ├── bookings/
│   │       │   └── route.ts              # POST /api/bookings
│   │       └── events/
│   │           └── search/
│   │               └── route.ts          # GET /api/events/search?q=&city=
│   │
│   ├── components/
│   │   ├── ui/                           # Shadcn-generated components
│   │   ├── layout/
│   │   │   ├── Header.tsx                # Logo, city selector, search, sign-in
│   │   │   ├── CitySelector.tsx          # City modal / picker
│   │   │   └── Footer.tsx
│   │   ├── home/
│   │   │   ├── HeroBanner.tsx            # "What's happening in {City}"
│   │   │   ├── EventGrid.tsx             # Grid of EventCard components
│   │   │   ├── EventCard.tsx             # Poster + title + category chip
│   │   │   └── CategoryFilter.tsx        # Category chip row
│   │   ├── search/
│   │   │   └── SearchOverlay.tsx         # Default + active search states
│   │   ├── events/
│   │   │   ├── DatePicker.tsx            # Showtime date selector
│   │   │   ├── VenueShowtimeList.tsx     # Venues + time chips for a date
│   │   │   └── TimeChip.tsx
│   │   ├── booking/
│   │   │   ├── SeatMap.tsx               # Theater-row seat grid
│   │   │   ├── SeatButton.tsx            # Individual seat (available/booked/selected)
│   │   │   ├── BookingSummary.tsx        # Selected seats + total amount
│   │   │   ├── FakePaymentModal.tsx      # Loading → success animation
│   │   │   └── DigitalTicket.tsx         # Confirmation ticket UI
│   │   └── admin/
│   │       ├── AdminShell.tsx            # Sidebar / admin navigation
│   │       ├── EventSearch.tsx           # Master event catalog search input
│   │       ├── EventSearchResult.tsx     # Single search result row
│   │       └── CreateMasterEventForm.tsx # Inline form for new master events
│   │
│   ├── db/
│   │   ├── schema.ts                     # All Drizzle table definitions
│   │   ├── index.ts                      # Drizzle client export
│   │   └── seed.ts                       # Seed script (pnpm db:seed)
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── server.ts                 # createServerClient (reads cookies)
│   │   │   ├── browser.ts                # createBrowserClient
│   │   │   └── middleware.ts             # updateSession helper
│   │   └── utils.ts                      # cn(), formatDate(), formatCurrency()
│   │
│   └── middleware.ts                      # Next.js middleware — protects /admin/*
│
├── drizzle/                              # Auto-generated migration SQL files
├── docs/
│   ├── SRS.md
│   ├── plan.md
│   └── architecture.md
├── CLAUDE.md
├── drizzle.config.ts
├── vitest.config.ts
├── tailwind.config.ts
├── .env.local
└── package.json
```

---

## Database Schema

### `master_events` — Global event catalog

```
id              uuid  PK
title           text  NOT NULL
slug            text  UNIQUE NOT NULL
description     text
category        enum  (movies|concerts|comedy|sports|theatre|art)
poster_url      text
duration_minutes int
release_date    date
created_at      timestamp
```

### `venues` — Physical venue (one per admin)

```
id              uuid  PK
admin_user_id   uuid  FK → auth.users.id  UNIQUE
name            text  NOT NULL
city            text  NOT NULL
address         text  NOT NULL
created_at      timestamp
```

### `showtimes` — Venue-specific scheduled event instance

```
id              uuid  PK
master_event_id uuid  FK → master_events.id
venue_id        uuid  FK → venues.id
show_date       date  NOT NULL
start_time      time  NOT NULL
price_regular   numeric(10,2)
price_premium   numeric(10,2)
created_at      timestamp
```

### `seats` — Physical seats per venue

```
id              uuid  PK
venue_id        uuid  FK → venues.id
row_label       text  NOT NULL   (A–J)
seat_number     int   NOT NULL   (1–12)
seat_type       enum  (regular|premium)
```

Seats are seeded once per venue. Theater layout: rows A–J, 12 seats per row = 120 seats per venue.

### `showtime_seats` — Per-showtime availability

```
id              uuid  PK
showtime_id     uuid  FK → showtimes.id
seat_id         uuid  FK → seats.id
status          enum  (available|booked)  DEFAULT available
```

Populated when a showtime is created (one row per seat, all `available`). Updated to `booked` on successful payment.

### `bookings` — Booking transaction

```
id              uuid  PK
user_id         uuid  FK → auth.users.id
showtime_id     uuid  FK → showtimes.id
ticket_count    int   NOT NULL  CHECK (ticket_count BETWEEN 1 AND 4)
total_amount    numeric(10,2)
status          enum  (confirmed|cancelled)  DEFAULT confirmed
created_at      timestamp
```

### `booking_seats` — Seats within a booking

```
id              uuid  PK
booking_id      uuid  FK → bookings.id
seat_id         uuid  FK → seats.id
```

---

## Route Map

| URL Pattern | Area | Purpose |
|---|---|---|
| `/` | Public | Home — hero, event grid, categories |
| `/events/[slug]` | Public | Event details, venue/showtime picker |
| `/booking/[showtimeId]/seats` | Public | Seat map selection |
| `/booking/[showtimeId]/confirmation` | Public | Digital ticket confirmation |
| `/auth/signin` | Public | Sign in |
| `/auth/signup` | Public | Sign up |
| `/admin/login` | Admin | Admin sign-in |
| `/admin/register` | Admin | Admin registration (open) |
| `/admin/onboarding` | Admin | Create venue profile |
| `/admin/dashboard` | Admin | Venue overview + showtimes |
| `/admin/showtimes/new` | Admin | Search-first showtime creation |
| `/api/bookings` | API | POST — create booking |
| `/api/events/search` | API | GET — search master catalog |

---

## Key Architectural Decisions

### City Filtering

- Selected city stored in a cookie named `tickethub_city`, defaults to `Kochi`.
- All public queries filter venues and showtimes by `venues.city = selectedCity`.
- City selection is not cosmetic — it directly controls what data is fetched.

### Seat Map Layout

- Theater rows A through J (10 rows), seats 1–12 per row (120 seats per venue).
- Row A is closest to the screen. Row J is furthest back.
- Seats in rows A–D are `premium`; rows E–J are `regular`.
- Visual: screen bar at top, rows rendered in alphabetical order downward.

### Admin Isolation (Tenancy)

- Each admin can only have one venue (`venues.admin_user_id` is UNIQUE).
- All admin DB queries must include `WHERE venues.admin_user_id = auth.uid()`.
- Middleware checks that the authenticated user has a venue record before serving admin pages (except onboarding).

### Admin Role Detection

- A user is considered an admin if they have a row in the `venues` table OR are in the middle of onboarding.
- No separate role claim is required for v1.

### Fake Payment

- No real payment gateway.
- Frontend shows a 1.5s loading spinner, then resolves.
- On resolution, `POST /api/bookings` is called.
- The API atomically: creates the booking, creates `booking_seats`, and updates `showtime_seats` to `booked`.

### 4-Ticket Limit Enforcement

- Frontend: seat selection is disabled once 4 seats are selected.
- Backend: `POST /api/bookings` returns 400 if `ticket_count > 4`.

### Search-First Admin Pattern

- Admins cannot create a showtime without first selecting a master event.
- Admin searches `master_events` by title; results are shown inline.
- Only if no result matches does the "Create New Event" option appear.
- This prevents duplicate master event records per venue.

---

## Environment Variables

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # used in seed script only
```
