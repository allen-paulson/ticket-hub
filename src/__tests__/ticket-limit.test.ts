import { describe, it, expect } from 'vitest'
import { validateTicketCount } from '@/lib/booking'

describe('validateTicketCount', () => {
  it('accepts 1 ticket', () => {
    expect(() => validateTicketCount(1)).not.toThrow()
  })

  it('accepts 4 tickets', () => {
    expect(() => validateTicketCount(4)).not.toThrow()
  })

  it('throws when count is 5', () => {
    expect(() => validateTicketCount(5)).toThrow('Maximum 4 tickets per booking')
  })

  it('throws when count is 0', () => {
    expect(() => validateTicketCount(0)).toThrow('At least 1 ticket required')
  })

  it('throws when count is negative', () => {
    expect(() => validateTicketCount(-1)).toThrow('At least 1 ticket required')
  })

  it('throws when count exceeds 4', () => {
    expect(() => validateTicketCount(10)).toThrow('Maximum 4 tickets per booking')
  })
})
