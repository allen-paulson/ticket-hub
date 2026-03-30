'use server'
import { redirect } from 'next/navigation'
import { db } from '@/db'
import { venues, seats } from '@/db/schema'
import { createClient } from '@/lib/supabase/server'

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']
const PREMIUM_ROWS = new Set(['A', 'B', 'C', 'D'])
const SEATS_PER_ROW = 12

export async function createVenue(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/admin/login')

  const name = formData.get('name') as string
  const city = formData.get('city') as string
  const address = formData.get('address') as string

  const [venue] = await db
    .insert(venues)
    .values({
      adminUserId: user.id,
      name,
      city,
      address,
    })
    .returning()

  // Seed seats for the venue
  const seatRows = ROWS.flatMap((row) =>
    Array.from({ length: SEATS_PER_ROW }, (_, i) => ({
      venueId: venue.id,
      rowLabel: row,
      seatNumber: i + 1,
      seatType: PREMIUM_ROWS.has(row)
        ? ('premium' as const)
        : ('regular' as const),
    })),
  )

  await db.insert(seats).values(seatRows)

  redirect('/admin/dashboard')
}
