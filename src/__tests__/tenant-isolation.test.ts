import { describe, it, expect } from 'vitest'
import { isTenantOwner } from '@/lib/booking'

type MockVenue = { id: string; adminUserId: string; name: string }

function getVenueForAdmin(venues: MockVenue[], adminUserId: string): MockVenue[] {
  return venues.filter((v) => isTenantOwner(adminUserId, v.adminUserId))
}

describe('tenant isolation', () => {
  const venues: MockVenue[] = [
    { id: 'v1', adminUserId: 'user-a', name: 'Venue A' },
    { id: 'v2', adminUserId: 'user-b', name: 'Venue B' },
    { id: 'v3', adminUserId: 'user-c', name: 'Venue C' },
  ]

  it('returns venue for matching admin', () => {
    const result = getVenueForAdmin(venues, 'user-a')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Venue A')
  })

  it('returns empty when admin does not match any venue', () => {
    const result = getVenueForAdmin(venues, 'user-unknown')
    expect(result).toHaveLength(0)
  })

  it('does not return venues belonging to other admins', () => {
    const result = getVenueForAdmin(venues, 'user-b')
    expect(result.every((v) => v.adminUserId === 'user-b')).toBe(true)
    expect(result.some((v) => v.adminUserId === 'user-a')).toBe(false)
  })

  it('isTenantOwner returns false for mismatched ids', () => {
    expect(isTenantOwner('user-a', 'user-b')).toBe(false)
  })

  it('isTenantOwner returns true for matching ids', () => {
    expect(isTenantOwner('user-a', 'user-a')).toBe(true)
  })
})
