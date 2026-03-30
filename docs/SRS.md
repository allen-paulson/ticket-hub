# TicketHub v1 Implementation Specification for Claude Code

## 1. Purpose

This document is the primary implementation spec for TicketHub v1. Claude Code must treat it as the main source of truth for product scope, technical direction, workflow, and acceptance criteria.

If a requirement is not explicitly defined here, Claude Code must not invent major product behavior, architecture, or features. When the document is silent on a non-trivial decision, Claude Code should prefer the simplest implementation consistent with the constraints below and clearly surface the assumption.

## 2. Project Summary

**Project Name:** TicketHub  
**Product Type:** Multi-tenant event ticketing platform  
**Primary Brand Color:** `#eb4e62`
**Core Concept:** A platform similar in spirit to BookMyShow where users can browse and book tickets for movies, concerts, sports, comedy, theatre, and art events, while venue admins manage listings and showtimes for their own venue.

### v1 Goal

Build a working, seedable, local-first TicketHub MVP with:

- public event discovery
- city-based filtering
- event details and showtime selection
- seat-map based booking
- fake payment flow
- admin venue onboarding
- search-first event linking and showtime creation

The result must be implementation-ready, runnable, and testable in local development.

## 3. Required Technology Stack

Claude Code must use the following stack unless the user explicitly changes it elsewhere:

- **Framework:** Next.js with App Router
- **Styling:** Tailwind CSS
- **Component System:** Shadcn UI
- **Backend/Data:** Supabase PostgreSQL
- **Authentication:** Supabase Auth
- **ORM / Query Layer:** Drizzle ORM
- **Deployment Target:** Vercel
- **Architecture Shape:** Single Next.js application, not a split monorepo

Claude Code must not leave ORM choice open and must not switch to Prisma.

## 4. High-Level Application Structure

TicketHub v1 is a **single Next.js App Router application** with two product areas:

- **Public app:** event discovery, event details, booking flow
- **Admin app:** dedicated `/admin` area for venue admins

### Required structure expectations

- Public and admin experiences may use route groups or segmented route structure.
- Admin routes must be protected.
- Admin UX must use dedicated admin auth routes under `/admin`.
- Public user auth and admin auth may use the same Supabase backend provider, but the UX and route entrypoints must remain separate.

Claude Code must not convert the project into multiple apps unless explicitly instructed later.

## 5. User Types

### 5.1 Public User

A standard user who:

- selects a city
- browses events
- views event details
- selects a venue and showtime
- books up to 4 seats
- completes fake payment
- receives a mock ticket confirmation

### 5.2 Venue Admin

A venue-side operator who:

- signs in through dedicated admin routes
- creates and manages exactly their own venue profile in v1
- searches the shared event catalog
- creates a new master event only when it does not already exist
- creates showtimes for their own venue

## 6. Multi-Tenant Model

TicketHub is multi-tenant at the venue/admin level.

### Required tenancy rule

Each admin is scoped to their own venue data in v1.

### Required behavior

- An admin must only manage their own venue and its showtimes.
- Admins must not see or manage another admin's venue data.
- The event catalog is shared globally across admins through `MasterEvent`.
- Venue-specific showtimes are local to each venue.

## 7. Core Domain Model

The database design must separate **global event catalog data** from **venue-specific scheduling and inventory**.

### 7.1 MasterEvent

Global event catalog entry shared across the platform.

Required fields:

- `id`
- `title`
- `slug` or equivalent route-safe identifier
- `description`
- `category`
- `posterUrl`
- `durationMinutes`
- `releaseDate` or event date metadata where applicable
- optional trailer/media fields if useful for event details page

### 7.2 Venue

Physical venue managed by one admin.

Required fields:

- `id`
- `adminUserId`
- `name`
- `city`
- `address`

### 7.3 Showtime

A venue-specific scheduled instance of a master event.

Required fields:

- `id`
- `masterEventId`
- `venueId`
- `showDate`
- `startTime`
- pricing structure reference or embedded pricing data
- showtime status if needed for internal logic

### 7.4 Seat Inventory

v1 requires a **real seat-map based flow**, not just quantity selection.

Claude Code must implement a seat inventory model that allows:

- display of a seat map for a showtime
- identification of booked vs available seats
- selection of individual seats
- persistence of selected seats into a booking after successful fake payment

This may be modeled with dedicated `Seat` / `ShowtimeSeat` tables or an equivalent normalized structure. Claude Code may choose the exact schema shape, but the implementation must support real per-seat availability.

### 7.5 Booking

Transaction record for a user's successful booking.

Required fields:

- `id`
- `userId`
- `showtimeId`
- booked seat references
- `ticketCount`
- `totalAmount`
- `status`
- created timestamp

### 7.6 Category

Use a defined category set for v1:

- Movies
- Concerts
- Comedy
- Sports
- Theatre
- Art

## 8. Authentication and Authorization

## 8.1 Public User Auth

Public users must have a standard sign-in flow suitable for making bookings.

## 8.2 Admin Auth

Admins must authenticate through dedicated admin routes under `/admin`.

### Required v1 expectation

- Dedicated admin sign-in UX is required.
- Admin area access must be protected.
- Admin route protection must enforce that a non-admin user cannot use admin functionality.

### Registration expectation

The original brief allowed `/admin/register`. For v1, the admin flow may include onboarding/registration if implemented cleanly, but the admin UX must remain dedicated to `/admin` routes and must not merge into the public sign-in path.

## 9. City Selection Rules

City selection is not cosmetic in v1. It must materially affect backend-backed UI behavior.

### Required city behavior

- Selected city filters discoverable events on the public side.
- Selected city filters venues shown on event details pages.
- Selected city filters showtime availability shown to the user.

### Default city

The original brief used **Kochi**. Claude Code may keep Kochi as the initial default if no better app-level default is introduced.

## 10. Public Experience Requirements

## 10.1 Header

Required header elements:

- TicketHub logo
- city selector
- search trigger / search input behavior
- sign-in entrypoint

### City selector

- Must show current city
- Must open a modal or equivalent selector
- Must support selecting from seeded cities

### Search behavior

The search interaction must support:

- a default discovery state
- an active search state

#### Default state

Show:

- search field
- category chips
- trending or highlighted events for the selected city

#### Active state

As the user types:

- replace default content with live matching results
- query against event catalog data relevant to the current city context

## 10.2 Home Page

Required sections:

- hero banner
- featured events section
- category filter section
- event grid

### Hero

Must communicate city-aware discovery, for example:

- "What's happening in {Selected City}"

### Event Grid

Must render actual event data, not hardcoded placeholders.

## 10.3 Event Details Page

Route shape may be `/event/[id]` or `/event/[slug]`, but the implementation must be consistent.

Required page behavior:

- show event poster/details/synopsis
- show date picker
- show venues in the selected city for the chosen date
- show available time chips per venue
- allow transition into booking flow for a selected showtime

## 11. Booking and Seat Selection Requirements

## 11.1 Seat Map

v1 requires a **real seat selection flow**.

Required behaviors:

- show a seat map for the selected showtime
- visually distinguish available vs unavailable seats
- allow selecting individual seats
- prevent selecting unavailable seats

## 11.2 Ticket Limit

A hard limit of **4 tickets per transaction** is required.

### Enforcement requirements

- Frontend must prevent selecting more than 4 seats.
- Backend must validate that no booking is created with more than 4 seats.

This must not be frontend-only.

## 11.3 Pricing

Total booking amount must be computed from the selected showtime pricing and selected seats/ticket count.

If tiers are used, the pricing model must remain understandable and deterministic.

## 11.4 Fake Payment

v1 must not integrate real payment gateways.

Required flow:

- user confirms selected seats
- fake payment loading state is shown
- payment resolves successfully
- booking is created
- seats become unavailable
- confirmation UI shows a mock digital ticket

## 11.5 Seat Persistence Semantics

For v1:

- seats are committed only on successful fake payment
- Claude Code does not need to implement advanced reservation locking before payment
- basic validation is still required so booked seats cannot be rebooked in normal flow

Complex concurrency handling is out of scope for v1.

## 12. Admin Experience Requirements

## 12.1 Venue Onboarding

After admin authentication, the admin must be able to create or complete their venue profile.

Minimum venue fields:

- venue name
- city
- address

## 12.2 Search-First Event Workflow

This is a mandatory admin pattern.

Required flow:

1. Admin searches the shared `MasterEvent` catalog.
2. If the event exists, the admin selects it.
3. If the event does not exist, the admin can create a new `MasterEvent`.
4. The admin then creates one or more showtimes for their own venue.

### Important rule

Claude Code must not design the admin flow around freely duplicating event records per venue. Shared event catalog reuse is a core requirement.

## 12.3 Admin Scope Boundaries

v1 admin scope is intentionally limited.

Included in v1:

- admin auth
- venue profile setup
- search existing event catalog
- create missing master event
- create showtimes for own venue

Not required in v1:

- full edit/delete operations
- booking operations dashboard
- analytics
- refund handling
- staff management
- advanced venue settings

Claude Code must not expand admin scope unless explicitly instructed later.

## 13. Required Seed Data

Seed/demo data is mandatory for v1 so Claude Code can verify end-to-end flows locally.

The seeded dataset must include:

- multiple cities
- multiple master events across categories
- multiple venues across cities
- showtimes for at least some events in each seeded city
- at least one admin-compatible seed path
- at least one user-bookable scenario
- at least some pre-booked seats to validate unavailable-seat rendering

The seeded data must be deterministic and sufficient to exercise:

- city switching
- event discovery
- event details filtering
- seat-map rendering
- successful booking
- admin search-first showtime creation

## 14. UI Guidance

This document is moderately prescriptive, not pixel-perfect.

Claude Code should aim for:

- clean production-style layout
- clear information hierarchy
- responsive desktop and mobile behavior
- visual consistency with the primary brand color `#eb4e62`

Claude Code should not:

- leave major screens as raw scaffolds
- rely on placeholder-only cards for core flows
- treat the UI as a pure prototype with broken or fake navigation between core pages

## 15. Out of Scope for v1

The following are explicitly out of scope unless the user later changes the spec:

- real payment integrations such as Stripe or Razorpay
- refunds and cancellations
- email or SMS notifications
- advanced analytics
- promotions, coupons, loyalty systems
- advanced concurrency and seat-lock timers
- complex search ranking systems
- organizer/staff sub-roles
- multi-venue admin management
- recommendation engines
- production-grade fraud prevention
- waitlists

Claude Code must not silently add these features.

## 16. Completion Criteria

Claude Code must consider TicketHub v1 complete only when all of the following are true:

- the app runs locally
- seeded data is available
- public discovery flow works
- city filtering works
- event details and venue/showtime selection work
- seat-map booking flow works
- 4-ticket limit is enforced in frontend and backend
- fake payment creates booking and persists seat unavailability
- admin can authenticate through `/admin` routes
- admin can create venue profile
- admin can search existing event catalog
- admin can create a new master event when needed
- admin can create showtimes for their own venue
- core paths are validated with basic tests or checks

## 17. Required Validation Scenarios

Claude Code must verify at least these scenarios during implementation:

1. A public user can select a city and see city-relevant events.
2. A public user can open an event details page and see only venues/showtimes for the selected city and date.
3. A public user can select seats, but cannot exceed 4 seats.
4. A public user cannot select seats that are already booked.
5. A successful fake payment creates a booking and marks seats unavailable afterward.
6. An admin can authenticate through dedicated admin routes.
7. An admin can create or complete a venue profile.
8. An admin can search the master catalog and reuse an existing event.
9. An admin can create a new master event only when needed.
10. An admin can create showtimes tied to their own venue.
11. Tenant isolation prevents one admin from managing another venue's showtimes in normal application flow.

## 18. Claude Code Execution Rules

This section is mandatory. Claude Code must follow these execution rules when implementing from this spec.

## 18.1 Do Not Invent Scope

Do not add major features not defined in this document.

## 18.2 Keep the Stack Fixed

Do not replace:

- Next.js App Router
- Supabase Auth
- Supabase Postgres
- Drizzle ORM
- Tailwind CSS
- Shadcn UI

## 18.3 Build in Phases

Claude Code must implement in this order unless blocked by a technical dependency:

### Phase 1: Foundation

- initialize Next.js app structure
- configure styling and base UI system
- configure Supabase and Drizzle
- define schema and migrations
- prepare seed data
- establish auth foundations

### Phase 2: Public Discovery

- header
- city selector
- search interaction
- homepage sections
- event listing and event details pages

### Phase 3: Booking Flow

- venue/date/showtime selection
- seat-map UI
- ticket limit enforcement
- booking persistence
- fake payment and confirmation flow

### Phase 4: Admin Flow

- admin auth routes
- venue onboarding
- search-first catalog reuse
- create master event
- create venue showtimes

### Phase 5: Validation

- run app
- verify happy paths
- add or run basic tests/checks for critical logic
- fix blocking issues in core flows

## 18.4 Prefer Simplicity

If multiple implementation options satisfy the spec, choose the simplest option that preserves:

- correctness
- maintainability
- seeded local verification
- route clarity
- tenant isolation

## 18.5 Surface Important Assumptions

If a small implementation detail is not specified here but must be chosen, Claude Code should:

- choose the simplest safe default
- keep the choice consistent
- state the assumption clearly in its implementation summary

## 19. Final Notes

This document is intended to optimize output quality from Claude Code by removing ambiguity and forcing a disciplined implementation path.

Claude Code should read this as:

- a product scope definition
- a technical stack constraint
- a delivery sequence
- an acceptance checklist

When in doubt, Claude Code must preserve scope discipline over feature expansion.
