'use client'
import { useState } from 'react'
import Link from 'next/link'
import { MapPin, Clock } from 'lucide-react'
import { cn, formatDate, formatTime } from '@/lib/utils'
import type { Showtime, Venue } from '@/db/schema'

export type ShowtimeWithVenue = {
  showtime: Showtime
  venue: Venue
}

interface VenueShowtimeListProps {
  showtimes: ShowtimeWithVenue[]
  eventSlug: string
}

export default function VenueShowtimeList({
  showtimes,
  eventSlug: _eventSlug,
}: VenueShowtimeListProps) {
  const uniqueDates = [...new Set(showtimes.map((s) => s.showtime.showDate))].sort()
  const [selectedDate, setSelectedDate] = useState(uniqueDates[0] ?? '')

  const dateShowtimes = showtimes.filter((s) => s.showtime.showDate === selectedDate)

  const byVenue = dateShowtimes.reduce<Record<string, ShowtimeWithVenue[]>>(
    (acc, item) => {
      const key = item.venue.id
      if (!acc[key]) acc[key] = []
      acc[key].push(item)
      return acc
    },
    {},
  )

  if (showtimes.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        <p>No showtimes available in your selected city.</p>
      </div>
    )
  }

  return (
    <div>
      {/* Date Picker */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {uniqueDates.map((date) => (
          <button
            key={date}
            onClick={() => setSelectedDate(date)}
            className={cn(
              'flex-shrink-0 px-4 py-2 rounded-lg border text-sm font-medium transition-colors',
              selectedDate === date
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background border-border hover:border-primary hover:text-primary',
            )}
          >
            {formatDate(date)}
          </button>
        ))}
      </div>

      {/* Venues */}
      <div className="space-y-6">
        {Object.entries(byVenue).map(([venueId, items]) => {
          const { venue } = items[0]
          return (
            <div key={venueId} className="border border-border rounded-xl p-4">
              <div className="mb-3">
                <h3 className="font-semibold text-base">{venue.name}</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {venue.address}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map(({ showtime }) => (
                  <Link
                    key={showtime.id}
                    href={`/booking/${showtime.id}/seats`}
                    className={cn(
                      'px-4 py-2 rounded-lg border border-border text-sm font-medium',
                      'hover:border-primary hover:text-primary hover:bg-primary/5 transition-colors',
                      'flex items-center gap-1.5',
                    )}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {formatTime(showtime.startTime)}
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
