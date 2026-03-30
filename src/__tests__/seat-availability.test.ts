import { describe, it, expect } from 'vitest'
import { filterAvailableSeats, filterBookedSeats } from '@/lib/booking'

type MockSeat = { id: string; status: 'available' | 'booked' }

const seats: MockSeat[] = [
  { id: '1', status: 'available' },
  { id: '2', status: 'booked' },
  { id: '3', status: 'available' },
  { id: '4', status: 'booked' },
  { id: '5', status: 'available' },
]

describe('filterAvailableSeats', () => {
  it('returns only available seats', () => {
    const available = filterAvailableSeats(seats)
    expect(available).toHaveLength(3)
    expect(available.every((s) => s.status === 'available')).toBe(true)
  })

  it('returns empty array when all seats are booked', () => {
    const allBooked: MockSeat[] = seats.map((s) => ({ ...s, status: 'booked' as const }))
    expect(filterAvailableSeats(allBooked)).toHaveLength(0)
  })
})

describe('filterBookedSeats', () => {
  it('returns only booked seats', () => {
    const booked = filterBookedSeats(seats)
    expect(booked).toHaveLength(2)
    expect(booked.every((s) => s.status === 'booked')).toBe(true)
  })

  it('returns empty array when all seats are available', () => {
    const allAvailable: MockSeat[] = seats.map((s) => ({ ...s, status: 'available' as const }))
    expect(filterBookedSeats(allAvailable)).toHaveLength(0)
  })
})
