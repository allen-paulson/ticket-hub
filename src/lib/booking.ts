export function validateTicketCount(count: number): void {
  if (count > 4) throw new Error('Maximum 4 tickets per booking')
  if (count < 1) throw new Error('At least 1 ticket required')
}

export function calculateTotal(
  seats: { seatType: 'regular' | 'premium' }[],
  priceRegular: number,
  pricePremium: number,
): number {
  return seats.reduce(
    (sum, seat) =>
      sum + (seat.seatType === 'premium' ? pricePremium : priceRegular),
    0,
  )
}

export function filterAvailableSeats<T extends { status: 'available' | 'booked' }>(
  seats: T[],
): T[] {
  return seats.filter((s) => s.status === 'available')
}

export function filterBookedSeats<T extends { status: 'available' | 'booked' }>(
  seats: T[],
): T[] {
  return seats.filter((s) => s.status === 'booked')
}

export function isTenantOwner(
  adminUserId: string,
  resourceAdminUserId: string,
): boolean {
  return adminUserId === resourceAdminUserId
}
