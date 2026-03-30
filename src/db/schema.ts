import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  numeric,
  date,
  time,
  timestamp,
  boolean,
  uniqueIndex,
  check,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

// ─── Enums ────────────────────────────────────────────────────────────────────

export const categoryEnum = pgEnum('category', [
  'movies',
  'concerts',
  'comedy',
  'sports',
  'theatre',
  'art',
])

export const seatTypeEnum = pgEnum('seat_type', ['regular', 'premium'])

export const seatStatusEnum = pgEnum('seat_status', ['available', 'booked'])

export const bookingStatusEnum = pgEnum('booking_status', [
  'confirmed',
  'cancelled',
])

// ─── Tables ───────────────────────────────────────────────────────────────────

export const masterEvents = pgTable('master_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  category: categoryEnum('category').notNull(),
  posterUrl: text('poster_url'),
  durationMinutes: integer('duration_minutes'),
  releaseDate: date('release_date'),
  isFeatured: boolean('is_featured').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
})

export const venues = pgTable(
  'venues',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    adminUserId: uuid('admin_user_id').notNull().unique(),
    name: text('name').notNull(),
    city: text('city').notNull(),
    address: text('address').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (t) => [uniqueIndex('venues_admin_user_id_idx').on(t.adminUserId)],
)

export const showtimes = pgTable('showtimes', {
  id: uuid('id').primaryKey().defaultRandom(),
  masterEventId: uuid('master_event_id')
    .notNull()
    .references(() => masterEvents.id),
  venueId: uuid('venue_id')
    .notNull()
    .references(() => venues.id),
  showDate: date('show_date').notNull(),
  startTime: time('start_time').notNull(),
  priceRegular: numeric('price_regular', { precision: 10, scale: 2 }),
  pricePremium: numeric('price_premium', { precision: 10, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow(),
})

export const seats = pgTable('seats', {
  id: uuid('id').primaryKey().defaultRandom(),
  venueId: uuid('venue_id')
    .notNull()
    .references(() => venues.id),
  rowLabel: text('row_label').notNull(),
  seatNumber: integer('seat_number').notNull(),
  seatType: seatTypeEnum('seat_type').notNull(),
})

export const showtimeSeats = pgTable('showtime_seats', {
  id: uuid('id').primaryKey().defaultRandom(),
  showtimeId: uuid('showtime_id')
    .notNull()
    .references(() => showtimes.id),
  seatId: uuid('seat_id')
    .notNull()
    .references(() => seats.id),
  status: seatStatusEnum('status').notNull().default('available'),
})

export const bookings = pgTable(
  'bookings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull(),
    showtimeId: uuid('showtime_id')
      .notNull()
      .references(() => showtimes.id),
    ticketCount: integer('ticket_count').notNull(),
    totalAmount: numeric('total_amount', { precision: 10, scale: 2 }),
    status: bookingStatusEnum('status').notNull().default('confirmed'),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (t) => [
    check('ticket_count_range', sql`${t.ticketCount} BETWEEN 1 AND 4`),
  ],
)

export const bookingSeats = pgTable('booking_seats', {
  id: uuid('id').primaryKey().defaultRandom(),
  bookingId: uuid('booking_id')
    .notNull()
    .references(() => bookings.id),
  seatId: uuid('seat_id')
    .notNull()
    .references(() => seats.id),
})

// ─── Types ────────────────────────────────────────────────────────────────────

export type MasterEvent = typeof masterEvents.$inferSelect
export type Venue = typeof venues.$inferSelect
export type Showtime = typeof showtimes.$inferSelect
export type Seat = typeof seats.$inferSelect
export type ShowtimeSeat = typeof showtimeSeats.$inferSelect
export type Booking = typeof bookings.$inferSelect
export type BookingSeat = typeof bookingSeats.$inferSelect
