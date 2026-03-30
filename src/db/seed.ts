import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { eq } from 'drizzle-orm'
import * as schema from './schema'
import {
  masterEvents,
  venues,
  showtimes,
  seats,
  showtimeSeats,
  bookings,
  bookingSeats,
} from './schema'

const client = postgres(process.env.DATABASE_URL!)
const db = drizzle(client, { schema })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } },
)

// ─── Seed data ────────────────────────────────────────────────────────────────

const CITIES = ['Kochi', 'Mumbai', 'Delhi', 'Bangalore']

const MASTER_EVENTS = [
  {
    title: 'Kalki 2898 AD',
    slug: 'kalki-2898-ad',
    description: 'A futuristic sci-fi epic set in the universe of Kalki, the final avatar of Vishnu.',
    category: 'movies' as const,
    posterUrl: 'https://unsplash.it/400/600?random=1',
    durationMinutes: 181,
    releaseDate: '2024-06-27',
    isFeatured: true,
  },
  {
    title: 'Pushpa 2: The Rule',
    slug: 'pushpa-2-the-rule',
    description: 'Pushpa Raj expands his red sandalwood smuggling empire while facing new threats.',
    category: 'movies' as const,
    posterUrl: 'https://unsplash.it/400/600?random=2',
    durationMinutes: 210,
    releaseDate: '2024-12-05',
    isFeatured: true,
  },
  {
    title: 'Coldplay: Music of the Spheres World Tour',
    slug: 'coldplay-music-of-the-spheres',
    description: 'Experience Coldplay live with their iconic light shows and stadium anthems.',
    category: 'concerts' as const,
    posterUrl: 'https://unsplash.it/400/600?random=3',
    durationMinutes: 150,
    releaseDate: '2025-01-18',
    isFeatured: true,
  },
  {
    title: 'Zakir Khan: Haq Se Single',
    slug: 'zakir-khan-haq-se-single',
    description: 'India\'s favourite "Sakht Launda" brings his hit comedy special to your city.',
    category: 'comedy' as const,
    posterUrl: 'https://unsplash.it/400/600?random=4',
    durationMinutes: 90,
    releaseDate: '2025-02-14',
  },
  {
    title: 'IPL 2025: MI vs RCB',
    slug: 'ipl-2025-mi-vs-rcb',
    description: 'The biggest rivalry in IPL history — Mumbai Indians face Royal Challengers Bangalore.',
    category: 'sports' as const,
    posterUrl: 'https://unsplash.it/400/600?random=5',
    durationMinutes: 240,
    releaseDate: '2025-03-22',
    isFeatured: true,
  },
  {
    title: 'Hamlet — A Modern Retelling',
    slug: 'hamlet-modern-retelling',
    description: 'A contemporary adaptation of Shakespeare\'s timeless tragedy set in corporate Mumbai.',
    category: 'theatre' as const,
    posterUrl: 'https://unsplash.it/400/600?random=6',
    durationMinutes: 135,
    releaseDate: '2025-01-10',
  },
  {
    title: 'Kochi Biennale 2025',
    slug: 'kochi-biennale-2025',
    description: 'Asia\'s largest contemporary art festival, showcasing works from over 90 international artists.',
    category: 'art' as const,
    posterUrl: 'https://unsplash.it/400/600?random=7',
    durationMinutes: 180,
    releaseDate: '2025-01-12',
  },
  {
    title: 'AR Rahman: Symphony of Sound',
    slug: 'ar-rahman-symphony-of-sound',
    description: 'The Mozart of Madras performs his greatest hits backed by a full orchestral ensemble.',
    category: 'concerts' as const,
    posterUrl: 'https://unsplash.it/400/600?random=8',
    durationMinutes: 120,
    releaseDate: '2025-04-05',
    isFeatured: true,
  },
  {
    title: 'Stand-Up Extravaganza ft. Kenny Sebastian',
    slug: 'standup-extravaganza-kenny-sebastian',
    description: 'Kenny Sebastian\'s new hour of relatable, hilarious observations about modern life.',
    category: 'comedy' as const,
    posterUrl: 'https://unsplash.it/400/600?random=9',
    durationMinutes: 75,
    releaseDate: '2025-03-01',
  },
  {
    title: 'The Impressionists: A Journey Through Light',
    slug: 'impressionists-journey-through-light',
    description: 'An immersive exhibition featuring iconic works by Monet, Renoir, and Degas.',
    category: 'art' as const,
    posterUrl: 'https://unsplash.it/400/600?random=10',
    durationMinutes: 90,
    releaseDate: '2025-02-20',
  },
  {
    title: 'Game Changer',
    slug: 'game-changer',
    description: 'Ram Charan stars as an IAS officer who wages war against corruption.',
    category: 'movies' as const,
    posterUrl: 'https://unsplash.it/400/600?random=11',
    durationMinutes: 163,
    releaseDate: '2025-01-10',
  },
]

const VENUE_SEED = [
  { name: 'PVR Cinemas Lulu', city: 'Kochi', address: 'Lulu Mall, NH 66, Edappally, Kochi' },
  { name: 'INOX Marine Drive', city: 'Kochi', address: 'Marine Drive Shopping Complex, Kochi' },
  { name: 'PVR Phoenix Palladium', city: 'Mumbai', address: 'Phoenix Palladium Mall, Lower Parel, Mumbai' },
  { name: 'INOX R City Mall', city: 'Mumbai', address: 'R City Mall, LBS Marg, Ghatkopar, Mumbai' },
  { name: 'PVR Ambience Mall', city: 'Delhi', address: 'Ambience Mall, DLF Cyber City, Gurugram, Delhi NCR' },
  { name: 'Cinepolis DLF Promenade', city: 'Delhi', address: 'DLF Promenade Mall, Vasant Kunj, Delhi' },
  { name: 'PVR Orion Mall', city: 'Bangalore', address: 'Orion Mall, Dr. Rajkumar Road, Malleshwaram, Bangalore' },
  { name: 'INOX Mantri Square', city: 'Bangalore', address: 'Mantri Square Mall, Sampige Road, Malleshwaram, Bangalore' },
]

async function seed() {
  console.log('🌱 Starting seed...')

  // ── 1. Create or fetch seeded admin user ──────────────────────────────────
  const adminEmail = 'admin@tickethub.dev'
  const adminPassword = 'Admin@123456'

  let adminUserId: string

  const { data: existingUser } = await supabase.auth.admin.listUsers()
  const found = existingUser?.users?.find((u) => u.email === adminEmail)

  if (found) {
    adminUserId = found.id
    console.log('✓ Admin user already exists:', adminUserId)
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
    })
    if (error) throw error
    adminUserId = data.user.id
    console.log('✓ Created admin user:', adminUserId)
  }

  // ── 2. Create or fetch a public test user ────────────────────────────────
  const userEmail = 'user@tickethub.dev'
  const userPassword = 'User@123456'
  let testUserId: string

  const foundUser = existingUser?.users?.find((u) => u.email === userEmail)
  if (foundUser) {
    testUserId = foundUser.id
    console.log('✓ Test user already exists:', testUserId)
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email: userEmail,
      password: userPassword,
      email_confirm: true,
    })
    if (error) throw error
    testUserId = data.user.id
    console.log('✓ Created test user:', testUserId)
  }

  // ── 3. Seed master events ─────────────────────────────────────────────────
  const existingEvents = await db.select({ slug: masterEvents.slug }).from(masterEvents)
  const existingSlugs = new Set(existingEvents.map((e) => e.slug))

  const eventsToInsert = MASTER_EVENTS.filter((e) => !existingSlugs.has(e.slug))
  if (eventsToInsert.length > 0) {
    await db.insert(masterEvents).values(eventsToInsert)
    console.log(`✓ Inserted ${eventsToInsert.length} master events`)
  } else {
    console.log('✓ Master events already seeded')
  }

  // Backfill isFeatured for already-inserted events
  const featuredSlugs = MASTER_EVENTS.filter((e) => e.isFeatured).map((e) => e.slug)
  for (const slug of featuredSlugs) {
    await db
      .update(masterEvents)
      .set({ isFeatured: true })
      .where(eq(masterEvents.slug, slug))
  }
  console.log(`✓ Marked ${featuredSlugs.length} events as featured`)

  const allEvents = await db.select().from(masterEvents)

  // ── 4. Seed venues ────────────────────────────────────────────────────────
  const existingVenues = await db.select().from(venues)

  // Seed admin's venue (first Kochi venue)
  let adminVenueId: string
  const adminVenueData = VENUE_SEED[0]
  const existingAdminVenue = existingVenues.find((v) => v.adminUserId === adminUserId)

  if (existingAdminVenue) {
    adminVenueId = existingAdminVenue.id
    console.log('✓ Admin venue already exists:', adminVenueId)
  } else {
    const [av] = await db
      .insert(venues)
      .values({ ...adminVenueData, adminUserId })
      .returning({ id: venues.id })
    adminVenueId = av.id
    console.log('✓ Created admin venue:', adminVenueId)
  }

  // Seed remaining venues with dummy UUIDs as adminUserId
  const crypto = await import('crypto')
  const otherVenueIds: string[] = []

  for (let i = 1; i < VENUE_SEED.length; i++) {
    const vd = VENUE_SEED[i]
    const existing = existingVenues.find(
      (v) => v.name === vd.name && v.city === vd.city,
    )
    if (existing) {
      otherVenueIds.push(existing.id)
    } else {
      const dummyAdminId = crypto.randomUUID()
      const [v] = await db
        .insert(venues)
        .values({ ...vd, adminUserId: dummyAdminId })
        .returning({ id: venues.id })
      otherVenueIds.push(v.id)
    }
  }
  console.log('✓ Venues seeded')

  // All venue ids grouped by city
  const allVenues = await db.select().from(venues)

  // ── 5. Seed seats for each venue ─────────────────────────────────────────
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']
  const premiumRows = new Set(['A', 'B', 'C', 'D'])

  for (const venue of allVenues) {
    const existingSeats = await db
      .select({ id: seats.id })
      .from(seats)
      .where(eq(seats.venueId, venue.id))
      .limit(1)

    if (existingSeats.length > 0) continue

    const seatRows = rows.flatMap((row) =>
      Array.from({ length: 12 }, (_, i) => ({
        venueId: venue.id,
        rowLabel: row,
        seatNumber: i + 1,
        seatType: premiumRows.has(row) ? ('premium' as const) : ('regular' as const),
      })),
    )
    await db.insert(seats).values(seatRows)
  }
  console.log('✓ Seats seeded for all venues')

  // ── 6. Seed showtimes ─────────────────────────────────────────────────────
  const todayStr = new Date().toISOString().split('T')[0]
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = tomorrow.toISOString().split('T')[0]
  const dayAfter = new Date()
  dayAfter.setDate(dayAfter.getDate() + 2)
  const dayAfterStr = dayAfter.toISOString().split('T')[0]

  // Map events to all venues in their city (or cross-city for concerts/sports)
  const showtimeConfigs = [
    // Kochi venues
    { event: 'kalki-2898-ad', venueIdx: 0, dates: [todayStr, tomorrowStr], times: ['10:30', '14:00', '18:30', '21:00'] },
    { event: 'pushpa-2-the-rule', venueIdx: 0, dates: [todayStr, tomorrowStr], times: ['11:00', '15:30', '19:00'] },
    { event: 'kochi-biennale-2025', venueIdx: 1, dates: [todayStr, tomorrowStr, dayAfterStr], times: ['10:00', '14:00'] },
    { event: 'game-changer', venueIdx: 1, dates: [todayStr, tomorrowStr], times: ['10:00', '13:30', '17:00', '20:30'] },
    // Mumbai venues
    { event: 'kalki-2898-ad', venueIdx: 2, dates: [todayStr, tomorrowStr], times: ['10:00', '13:30', '17:00', '20:30'] },
    { event: 'coldplay-music-of-the-spheres', venueIdx: 2, dates: [tomorrowStr], times: ['19:00'] },
    { event: 'hamlet-modern-retelling', venueIdx: 3, dates: [todayStr, tomorrowStr], times: ['15:00', '19:30'] },
    { event: 'pushpa-2-the-rule', venueIdx: 3, dates: [todayStr, tomorrowStr], times: ['11:30', '16:00', '20:00'] },
    // Delhi venues
    { event: 'ipl-2025-mi-vs-rcb', venueIdx: 4, dates: [tomorrowStr, dayAfterStr], times: ['19:30'] },
    { event: 'zakir-khan-haq-se-single', venueIdx: 4, dates: [todayStr, tomorrowStr], times: ['18:00', '21:00'] },
    { event: 'game-changer', venueIdx: 5, dates: [todayStr, tomorrowStr], times: ['10:30', '14:00', '17:30', '21:00'] },
    { event: 'impressionists-journey-through-light', venueIdx: 5, dates: [todayStr, dayAfterStr], times: ['10:00', '14:00', '17:00'] },
    // Bangalore venues
    { event: 'ar-rahman-symphony-of-sound', venueIdx: 6, dates: [tomorrowStr, dayAfterStr], times: ['19:00'] },
    { event: 'standup-extravaganza-kenny-sebastian', venueIdx: 6, dates: [todayStr, tomorrowStr], times: ['18:00', '21:00'] },
    { event: 'kalki-2898-ad', venueIdx: 7, dates: [todayStr, tomorrowStr], times: ['10:00', '13:00', '16:00', '19:00'] },
    { event: 'coldplay-music-of-the-spheres', venueIdx: 7, dates: [dayAfterStr], times: ['19:30'] },
  ]

  const allVenuesSorted = [
    ...allVenues.filter((v) => v.city === 'Kochi'),
    ...allVenues.filter((v) => v.city === 'Mumbai'),
    ...allVenues.filter((v) => v.city === 'Delhi'),
    ...allVenues.filter((v) => v.city === 'Bangalore'),
  ]

  const insertedShowtimeIds: string[] = []

  for (const cfg of showtimeConfigs) {
    const event = allEvents.find((e) => e.slug === cfg.event)
    const venue = allVenuesSorted[cfg.venueIdx]
    if (!event || !venue) continue

    for (const showDate of cfg.dates) {
      for (const startTime of cfg.times) {
        const existing = await db
          .select({ id: showtimes.id })
          .from(showtimes)
          .where(
            eq(showtimes.masterEventId, event.id),
          )
          .limit(1)

        // Simple dedup: check if this venue+date+time combo exists
        const allShowtimesForVenue = await db
          .select()
          .from(showtimes)
          .where(eq(showtimes.venueId, venue.id))

        const duplicate = allShowtimesForVenue.find(
          (s) => s.showDate === showDate && s.startTime === startTime && s.masterEventId === event.id,
        )
        if (duplicate) {
          insertedShowtimeIds.push(duplicate.id)
          continue
        }

        const isPremiumEvent = ['concerts', 'sports'].includes(event.category)
        const [st] = await db
          .insert(showtimes)
          .values({
            masterEventId: event.id,
            venueId: venue.id,
            showDate,
            startTime,
            priceRegular: isPremiumEvent ? '1500.00' : '220.00',
            pricePremium: isPremiumEvent ? '3000.00' : '440.00',
          })
          .returning({ id: showtimes.id })
        insertedShowtimeIds.push(st.id)
      }
    }
  }
  console.log('✓ Showtimes seeded')

  // ── 7. Seed showtime_seats for all new showtimes ──────────────────────────
  const allShowtimes = await db.select().from(showtimes)

  for (const st of allShowtimes) {
    const existing = await db
      .select({ id: showtimeSeats.id })
      .from(showtimeSeats)
      .where(eq(showtimeSeats.showtimeId, st.id))
      .limit(1)

    if (existing.length > 0) continue

    const venueSeats = await db
      .select({ id: seats.id })
      .from(seats)
      .where(eq(seats.venueId, st.venueId))

    if (venueSeats.length === 0) continue

    await db.insert(showtimeSeats).values(
      venueSeats.map((seat) => ({
        showtimeId: st.id,
        seatId: seat.id,
        status: 'available' as const,
      })),
    )
  }
  console.log('✓ Showtime seats seeded')

  // ── 8. Pre-book some seats on the first Kochi showtime ───────────────────
  const kochievent = allEvents.find((e) => e.slug === 'kalki-2898-ad')
  const kochiVenue = allVenuesSorted[0]

  if (kochievent && kochiVenue) {
    const kochiShowtime = await db
      .select()
      .from(showtimes)
      .where(eq(showtimes.venueId, kochiVenue.id))
      .limit(1)

    if (kochiShowtime.length > 0) {
      const st = kochiShowtime[0]
      const existingBooking = await db
        .select({ id: bookings.id })
        .from(bookings)
        .where(eq(bookings.showtimeId, st.id))
        .limit(1)

      if (existingBooking.length === 0) {
        // Book seats A1–A4
        const seatsToBook = await db
          .select()
          .from(seats)
          .where(eq(seats.venueId, kochiVenue.id))

        const bookedSeats = seatsToBook
          .filter((s) => s.rowLabel === 'A' && s.seatNumber <= 4)

        if (bookedSeats.length >= 4) {
          const [booking] = await db
            .insert(bookings)
            .values({
              userId: testUserId,
              showtimeId: st.id,
              ticketCount: 4,
              totalAmount: '1760.00',
              status: 'confirmed',
            })
            .returning({ id: bookings.id })

          await db.insert(bookingSeats).values(
            bookedSeats.slice(0, 4).map((seat) => ({
              bookingId: booking.id,
              seatId: seat.id,
            })),
          )

          // Mark showtime_seats as booked
          for (const seat of bookedSeats.slice(0, 4)) {
            const [ss] = await db
              .select({ id: showtimeSeats.id })
              .from(showtimeSeats)
              .where(eq(showtimeSeats.seatId, seat.id))
            // find matching showtime seat
            const matchingSS = await db
              .select()
              .from(showtimeSeats)
              .where(eq(showtimeSeats.showtimeId, st.id))

            const seatRecord = matchingSS.find((r) => r.seatId === seat.id)
            if (seatRecord) {
              await db
                .update(showtimeSeats)
                .set({ status: 'booked' })
                .where(eq(showtimeSeats.id, seatRecord.id))
            }
          }

          console.log('✓ Pre-booked seats A1–A4 on first Kochi showtime')
        }
      } else {
        console.log('✓ Pre-booked seats already exist')
      }
    }
  }

  console.log('')
  console.log('✅ Seed complete!')
  console.log('')
  console.log('  Admin login:  admin@tickethub.dev / Admin@123456')
  console.log('  User login:   user@tickethub.dev  / User@123456')
  console.log('')

  await client.end()
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
