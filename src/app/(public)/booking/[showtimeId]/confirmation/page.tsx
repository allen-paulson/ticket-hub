import { notFound, redirect } from 'next/navigation'
import { db } from '@/db'
import {
  bookings,
  bookingSeats,
  seats,
  showtimes,
  masterEvents,
  venues,
} from '@/db/schema'
import { eq } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'
import DigitalTicket from '@/components/booking/DigitalTicket'

interface ConfirmationPageProps {
  params: Promise<{ showtimeId: string }>
  searchParams: Promise<{ bookingId?: string }>
}

export default async function ConfirmationPage({
  params: _params,
  searchParams,
}: ConfirmationPageProps) {
  const { bookingId } = await searchParams

  if (!bookingId) redirect('/')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/signin')

  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, bookingId))

  if (!booking || booking.userId !== user.id) notFound()

  const [showtimeRow] = await db
    .select({ showtime: showtimes, venue: venues, event: masterEvents })
    .from(showtimes)
    .innerJoin(venues, eq(showtimes.venueId, venues.id))
    .innerJoin(masterEvents, eq(showtimes.masterEventId, masterEvents.id))
    .where(eq(showtimes.id, booking.showtimeId))

  if (!showtimeRow) notFound()

  const bookedSeatRows = await db
    .select({ seat: seats })
    .from(bookingSeats)
    .innerJoin(seats, eq(bookingSeats.seatId, seats.id))
    .where(eq(bookingSeats.bookingId, bookingId))

  const bookedSeats = bookedSeatRows.map((r) => r.seat)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 text-3xl mb-4">
          ✓
        </div>
        <h1 className="text-2xl font-bold">Booking Confirmed!</h1>
        <p className="text-muted-foreground mt-1">
          Your tickets have been booked successfully.
        </p>
      </div>

      <DigitalTicket
        booking={booking}
        event={showtimeRow.event}
        venue={showtimeRow.venue}
        showtime={showtimeRow.showtime}
        seats={bookedSeats}
      />
    </div>
  )
}
