'use server'
import { redirect } from 'next/navigation'
import { db } from '@/db'
import { showtimes, showtimeSeats, seats, venues, masterEvents } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'

export interface CreateShowtimeData {
  masterEventId: string
  showDate: string
  startTime: string
  priceRegular: string
  pricePremium: string
}

export async function createShowtime(data: CreateShowtimeData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/admin/login')

  const [venue] = await db
    .select()
    .from(venues)
    .where(eq(venues.adminUserId, user.id))

  if (!venue) redirect('/admin/onboarding')

  const [st] = await db
    .insert(showtimes)
    .values({
      masterEventId: data.masterEventId,
      venueId: venue.id,
      showDate: data.showDate,
      startTime: data.startTime,
      priceRegular: data.priceRegular,
      pricePremium: data.pricePremium,
    })
    .returning()

  // Seed showtime_seats from venue's seats
  const venueSeats = await db
    .select()
    .from(seats)
    .where(eq(seats.venueId, venue.id))

  if (venueSeats.length > 0) {
    await db.insert(showtimeSeats).values(
      venueSeats.map((s) => ({
        showtimeId: st.id,
        seatId: s.id,
        status: 'available' as const,
      })),
    )
  }

  redirect('/admin/dashboard')
}

export interface CreateMasterEventData {
  title: string
  slug: string
  category: 'movies' | 'concerts' | 'comedy' | 'sports' | 'theatre' | 'art'
  description?: string
  posterUrl?: string
  durationMinutes?: number
}

export async function createMasterEvent(data: CreateMasterEventData) {
  const [event] = await db
    .insert(masterEvents)
    .values({
      title: data.title,
      slug: data.slug,
      category: data.category,
      description: data.description ?? null,
      posterUrl: data.posterUrl ?? null,
      durationMinutes: data.durationMinutes ?? null,
    })
    .returning()

  return event
}
