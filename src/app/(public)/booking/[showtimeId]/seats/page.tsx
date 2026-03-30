import { redirect } from 'next/navigation'
import { notFound } from 'next/navigation'
import { db } from '@/db'
import { showtimes, venues, masterEvents, showtimeSeats, seats } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'
import SeatMap from '@/components/booking/SeatMap'
import { formatDate, formatTime } from '@/lib/utils'
import { MapPin, Clock, Calendar } from 'lucide-react'

interface SeatsPageProps {
  params: Promise<{ showtimeId: string }>
}

export default async function SeatsPage({ params }: SeatsPageProps) {
  const { showtimeId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/auth/signin?redirectTo=/booking/${showtimeId}/seats`)
  }

  const [showtimeRow] = await db
    .select({ showtime: showtimes, venue: venues, event: masterEvents })
    .from(showtimes)
    .innerJoin(venues, eq(showtimes.venueId, venues.id))
    .innerJoin(masterEvents, eq(showtimes.masterEventId, masterEvents.id))
    .where(eq(showtimes.id, showtimeId))

  if (!showtimeRow) notFound()

  const seatsData = await db
    .select({ showtimeSeat: showtimeSeats, seat: seats })
    .from(showtimeSeats)
    .innerJoin(seats, eq(showtimeSeats.seatId, seats.id))
    .where(eq(showtimeSeats.showtimeId, showtimeId))

  const seatMapData = seatsData.map(({ showtimeSeat, seat }) => ({
    seat,
    status: showtimeSeat.status,
  }))

  const { showtime, venue, event } = showtimeRow

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      {/* Event info */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">{event.title}</h1>
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {venue.name}, {venue.city}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {formatDate(showtime.showDate)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {formatTime(showtime.startTime)}
          </span>
        </div>
      </div>

      <SeatMap
        showtimeId={showtimeId}
        seats={seatMapData}
        priceRegular={showtime.priceRegular ?? '200'}
        pricePremium={showtime.pricePremium ?? '350'}
      />
    </div>
  )
}
