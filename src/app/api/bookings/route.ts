import { NextRequest } from 'next/server'
import { db } from '@/db'
import {
  showtimeSeats,
  bookings,
  bookingSeats,
  seats,
  showtimes,
} from '@/db/schema'
import { eq, and, inArray } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'
import { validateTicketCount, calculateTotal } from '@/lib/booking'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: { showtimeId: string; seatIds: string[] }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { showtimeId, seatIds } = body

  if (!showtimeId || !Array.isArray(seatIds)) {
    return Response.json({ error: 'showtimeId and seatIds are required' }, { status: 400 })
  }

  try {
    validateTicketCount(seatIds.length)
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'Invalid ticket count' },
      { status: 400 },
    )
  }

  // Fetch showtime_seats for these seat IDs + this showtime
  const showtimeSeatRows = await db
    .select({ showtimeSeat: showtimeSeats, seat: seats })
    .from(showtimeSeats)
    .innerJoin(seats, eq(showtimeSeats.seatId, seats.id))
    .where(
      and(
        eq(showtimeSeats.showtimeId, showtimeId),
        inArray(showtimeSeats.seatId, seatIds),
      ),
    )

  if (showtimeSeatRows.length !== seatIds.length) {
    return Response.json({ error: 'One or more seats not found' }, { status: 400 })
  }

  const alreadyBooked = showtimeSeatRows.some(
    (r) => r.showtimeSeat.status === 'booked',
  )
  if (alreadyBooked) {
    return Response.json(
      { error: 'One or more seats are already booked' },
      { status: 400 },
    )
  }

  // Fetch showtime for pricing
  const [showtime] = await db
    .select()
    .from(showtimes)
    .where(eq(showtimes.id, showtimeId))

  if (!showtime) {
    return Response.json({ error: 'Showtime not found' }, { status: 400 })
  }

  const priceRegular = parseFloat(showtime.priceRegular ?? '200')
  const pricePremium = parseFloat(showtime.pricePremium ?? '350')

  const totalAmount = calculateTotal(
    showtimeSeatRows.map((r) => ({ seatType: r.seat.seatType })),
    priceRegular,
    pricePremium,
  )

  // Transaction
  let bookingId: string | undefined

  try {
    await db.transaction(async (tx) => {
      const [booking] = await tx
        .insert(bookings)
        .values({
          userId: user.id,
          showtimeId,
          ticketCount: seatIds.length,
          totalAmount: totalAmount.toString(),
          status: 'confirmed',
        })
        .returning()

      bookingId = booking.id

      await tx.insert(bookingSeats).values(
        seatIds.map((seatId) => ({
          bookingId: booking.id,
          seatId,
        })),
      )

      await tx
        .update(showtimeSeats)
        .set({ status: 'booked' })
        .where(
          and(
            eq(showtimeSeats.showtimeId, showtimeId),
            inArray(showtimeSeats.seatId, seatIds),
          ),
        )
    })
  } catch {
    return Response.json({ error: 'Failed to create booking' }, { status: 500 })
  }

  if (!bookingId) {
    return Response.json({ error: 'Failed to create booking' }, { status: 500 })
  }

  return Response.json({ bookingId, totalAmount })
}
