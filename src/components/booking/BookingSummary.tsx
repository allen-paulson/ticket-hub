'use client'
import { formatCurrency } from '@/lib/utils'
import type { Seat } from '@/db/schema'

export type SeatWithStatus = {
  seat: Seat
  status: 'available' | 'booked'
}

interface BookingSummaryProps {
  selectedSeats: SeatWithStatus[]
  priceRegular: string
  pricePremium: string
}

export default function BookingSummary({
  selectedSeats,
  priceRegular,
  pricePremium,
}: BookingSummaryProps) {
  const total = selectedSeats.reduce((sum, { seat }) => {
    const price =
      seat.seatType === 'premium' ? parseFloat(pricePremium) : parseFloat(priceRegular)
    return sum + price
  }, 0)

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      <h3 className="font-semibold text-base">Booking Summary</h3>
      {selectedSeats.length === 0 ? (
        <p className="text-sm text-muted-foreground">No seats selected</p>
      ) : (
        <>
          <div className="space-y-2">
            {selectedSeats.map(({ seat }) => {
              const price =
                seat.seatType === 'premium'
                  ? parseFloat(pricePremium)
                  : parseFloat(priceRegular)
              return (
                <div key={seat.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {seat.rowLabel}
                    {seat.seatNumber} —{' '}
                    <span className="capitalize">{seat.seatType}</span>
                  </span>
                  <span className="font-medium">{formatCurrency(price)}</span>
                </div>
              )
            })}
          </div>
          <div className="border-t border-border pt-3 flex justify-between font-semibold">
            <span>Total</span>
            <span className="text-primary">{formatCurrency(total)}</span>
          </div>
        </>
      )}
    </div>
  )
}
