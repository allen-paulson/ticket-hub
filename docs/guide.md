# TicketHub — Developer Guide

## Quick Start

```bash
pnpm dev        # start dev server → http://localhost:3000
pnpm build      # production build
pnpm test       # run unit tests
```

---

## Seeded Accounts

| Role  | Email                    | Password       |
|-------|--------------------------|----------------|
| Admin | `admin@tickethub.dev`    | `Admin@123456` |
| User  | `user@tickethub.dev`     | `User@123456`  |

The admin account owns **PVR Cinemas Lulu** venue in Kochi.
Seats A1–A4 on the first Kalki 2898 AD showtime are pre-booked to demonstrate the unavailable-seat UI.

---

## Admin Flow

### Registering a new admin

1. Go to `/admin/register`
2. Enter email + password (min 6 chars)
3. You are redirected to `/admin/onboarding`
4. Fill in: **Venue Name**, **City** (Kochi / Mumbai / Delhi / Bangalore), **Address**
5. Submit → venue is created and you land on `/admin/dashboard`

> Each admin account maps to exactly **one venue**. You cannot create a second venue with the same account.

### Creating a showtime (search-first flow)

1. From the dashboard, click **Add Showtime**
2. **Search** for an existing event by title (e.g. "Kalki", "Coldplay")
3. If found → click **Select**
4. If not found → click **Create New Event**, fill in title / category / description / poster URL / duration, then submit
5. Fill in the showtime form: **Date**, **Start Time**, **Regular Price**, **Premium Price**
6. Submit → showtime appears on your dashboard immediately

> Creating a showtime also auto-generates 120 seat records (rows A–J × seats 1–12) for that showtime so the seat map works right away.

---

## Adding Data

### Option 1 — Via the admin UI (recommended for showtimes)

Log in at `/admin/login` and use the **Add Showtime** flow described above.

### Option 2 — Re-run the seed script

The seed script is **idempotent** — it skips records that already exist.

```bash
pnpm db:seed
```

To add more seed data, edit `src/db/seed.ts`:

- **New master events** → add entries to the `MASTER_EVENTS` array
- **New venues** → add entries to the `VENUE_SEED` array (requires a unique `adminUserId` UUID)
- **New showtimes** → add entries to the `showtimeConfigs` array, referencing event slug and venue index

Poster images use `https://unsplash.it/400/600?random={n}` — change the number for a different image.

### Option 3 — Direct DB via Supabase Dashboard

Go to [supabase.com](https://supabase.com) → your project → **Table Editor**.

Tables in insertion order (respect foreign keys):
1. `master_events`
2. `venues` (requires a valid `auth.users` UUID as `admin_user_id`)
3. `showtimes` (refs `master_events` + `venues`)
4. `seats` (refs `venues`) — 120 rows per venue (A–J × 1–12)
5. `showtime_seats` (refs `showtimes` + `seats`) — 120 rows per showtime, all `available`

---

## Seat Pricing

| Rows | Type    | Default (regular events) | Default (concerts/sports) |
|------|---------|--------------------------|---------------------------|
| A–D  | Premium | ₹440                     | ₹3,000                    |
| E–J  | Regular | ₹220                     | ₹1,500                    |

Prices are set per showtime and can be customised when creating a showtime in the admin UI.

---

## City Filtering

Selected city is stored in a cookie (`tickethub_city`, default: `Kochi`).
Users change it via the **city selector** in the header.
All event/venue/showtime queries are filtered by this city — changing it refreshes the page content.

---

## Environment Variables

Stored in `.env.local` (never commit this file):

```
NEXT_PUBLIC_SUPABASE_URL=        # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # Supabase anon/public key
SUPABASE_SERVICE_ROLE_KEY=       # Used only by the seed script
DATABASE_URL=                    # Direct Postgres connection for Drizzle
```

> **Note:** If your database password contains special characters (e.g. `@`), URL-encode them in `DATABASE_URL`.
> Example: `admin@TicketHub` → `admin%40TicketHub`

---

## Database Commands

```bash
pnpm db:push      # push schema changes to Supabase (no migration files)
pnpm db:generate  # generate SQL migration files into /drizzle
pnpm db:seed      # seed all tables (idempotent)
```

Schema is defined in `src/db/schema.ts`. After editing it, run `pnpm db:push` to apply changes.

---

## Project Structure (key files)

```
src/
├── app/
│   ├── (public)/          # public pages (home, events, booking, auth)
│   ├── admin/             # admin pages (login, register, onboarding, dashboard, showtimes)
│   ├── api/
│   │   ├── bookings/      # POST /api/bookings — creates booking
│   │   └── events/search/ # GET /api/events/search?q= — searches master events
│   └── actions.ts         # server actions (setCity, getCity)
├── components/
│   ├── layout/            # Header, CitySelector, Footer
│   ├── home/              # HeroBanner, EventCard, EventGrid, CategoryFilter
│   ├── search/            # SearchOverlay
│   ├── events/            # VenueShowtimeList, DatePicker, TimeChip
│   ├── booking/           # SeatMap, FakePaymentModal, DigitalTicket
│   └── admin/             # AdminShell, EventSearch, CreateMasterEventForm
├── db/
│   ├── schema.ts          # Drizzle table definitions
│   ├── index.ts           # Drizzle client
│   └── seed.ts            # seed script
└── lib/
    ├── supabase/           # server.ts, browser.ts, middleware.ts
    ├── booking.ts          # validateTicketCount, calculateTotal
    └── utils.ts            # cn, formatDate, formatTime, formatCurrency
```

---

## Known Constraints (v1)

- **4 tickets max** per booking — enforced in the UI and in `/api/bookings`
- **No seat-lock timer** — two users can select the same seat simultaneously; first to pay wins
- **No real payments** — fake 1.5s loading state, always succeeds
- **One venue per admin** — enforced via unique constraint on `venues.admin_user_id`
- **No cancellations or refunds** in v1
- **No email confirmation** — Supabase email confirmation is disabled for seeded accounts (set via admin API)
