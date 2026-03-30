import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { formatDate, formatTime, formatCurrency } from '@/lib/utils'
import { MapPin, Clock, Calendar, Ticket } from 'lucide-react'
import type { MasterEvent, Venue, Showtime, Seat, Booking } from '@/db/schema'

interface DigitalTicketProps {
  booking: Booking
  event: MasterEvent
  venue: Venue
  showtime: Showtime
  seats: Seat[]
}

export default function DigitalTicket({
  booking,
  event,
  venue,
  showtime,
  seats,
}: DigitalTicketProps) {
  return (
    <div className="max-w-md mx-auto">
      <div className="rounded-2xl overflow-hidden shadow-xl border border-border">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6">
          <div className="flex items-center gap-2 mb-4">
            <Ticket className="h-5 w-5" />
            <span className="font-bold text-lg">TicketHub</span>
          </div>
          <h2 className="text-2xl font-bold">{event.title}</h2>
          <p className="text-primary-foreground/80 text-sm mt-1 capitalize">
            {event.category}
          </p>
        </div>

        {/* Details */}
        <div className="bg-card p-6 space-y-4">
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <div>
              <p className="font-medium">{venue.name}</p>
              <p className="text-muted-foreground">{venue.address}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{formatDate(showtime.showDate)}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{formatTime(showtime.startTime)}</span>
          </div>

          {/* Seats */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
              Seats
            </p>
            <div className="flex flex-wrap gap-2">
              {seats.map((seat) => (
                <span
                  key={seat.id}
                  className="px-2.5 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium"
                >
                  {seat.rowLabel}
                  {seat.seatNumber}
                </span>
              ))}
            </div>
          </div>

          {/* Dashed separator */}
          <div className="border-t border-dashed border-border" />

          {/* Amount */}
          {booking.totalAmount && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total Paid</span>
              <span className="font-bold text-primary">
                {formatCurrency(booking.totalAmount)}
              </span>
            </div>
          )}

          {/* QR placeholder */}
          <div className="flex justify-center py-2">
            <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center text-xs text-muted-foreground">
              QR Code
            </div>
          </div>

          {/* Booking ID */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
              Booking ID
            </p>
            <p className="font-mono text-xs bg-muted px-3 py-2 rounded break-all">
              {booking.id}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <Button asChild variant="outline">
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    </div>
  )
}
