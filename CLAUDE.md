# TicketHub — Claude Code Instructions

## Project Overview

TicketHub is a multi-tenant event ticketing platform (similar to BookMyShow) where public users browse and book tickets for movies, concerts, sports, comedy, theatre, and art events. Venue admins manage their own venue listings and showtimes.

- **Primary brand color:** `#eb4e62`
- **Default city:** Kochi
- **Source of truth:** `docs/SRS.md`

## Reference Documents

- `docs/SRS.md` — full product spec, domain model, acceptance criteria
- `docs/plan.md` — phased implementation plan with tasks
- `docs/architecture.md` — file structure, schema, and architectural decisions

## Fixed Technology Stack

Do NOT replace or switch any of the following:

| Concern | Choice |
|---|---|
| Framework | Next.js with App Router |
| Styling | Tailwind CSS |
| Components | Shadcn UI |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth |
| ORM | Drizzle ORM (not Prisma) |
| Deployment | Vercel |
| Package manager | pnpm |
| Testing | Vitest |

The application is a **single Next.js app** — do not convert to a monorepo.

## Development Commands

```bash
pnpm dev          # Start local dev server
pnpm build        # Production build
pnpm test         # Run Vitest tests
pnpm db:generate  # Generate Drizzle migrations
pnpm db:push      # Push schema to Supabase
pnpm db:seed      # Run seed script
```

## Execution Rules (from SRS §18)

1. **Do not invent scope** — only implement what is defined in the SRS.
2. **Keep stack fixed** — no substitutions allowed.
3. **Build in phases** — follow the order in `docs/plan.md`.
4. **Prefer simplicity** — choose the simplest option that satisfies requirements.
5. **Surface assumptions** — if a detail is unspecified, choose a safe default and state it clearly.

## Key Architecture Decisions

- Public and admin areas are in the same Next.js app using route groups.
- Admin routes (`/admin/*`) are protected by middleware.
- Admin auth uses dedicated routes: `/admin/login`, `/admin/register`.
- City selection is stored in a cookie, defaults to Kochi, and materially filters events/venues/showtimes.
- Seat map uses theater-style rows (A–J, seats 1–12) with a screen visual at top.
- Admin accounts: open registration at `/admin/register`.
- Seats are per-venue; `showtime_seats` tracks per-showtime availability status.
- 4-ticket limit enforced both in frontend UI and in the `/api/bookings` route.

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

## Out of Scope for v1

Do not add any of the following unless the user explicitly requests it:

- Real payment integrations (Stripe, Razorpay, etc.)
- Refunds or cancellations
- Email or SMS notifications
- Analytics dashboards
- Promotions, coupons, or loyalty systems
- Seat-lock timers or advanced concurrency
- Multi-venue admin management
- Recommendation engines
- Organizer/staff sub-roles
- Waitlists
- Production fraud prevention

## Completion Checklist

The app is complete when all of the following pass:

- [ ] App runs locally with seeded data
- [ ] City filtering works on public discovery
- [ ] Event details shows only city-relevant venues and showtimes
- [ ] Seat map renders with correct available/booked states
- [ ] 4-ticket limit enforced on frontend and backend
- [ ] Fake payment creates booking and persists seat unavailability
- [ ] Admin can authenticate via `/admin` routes
- [ ] Admin can create a venue profile
- [ ] Admin can search and reuse existing master events
- [ ] Admin can create a new master event when needed
- [ ] Admin can create showtimes for their own venue
- [ ] Tenant isolation prevents cross-venue admin access
