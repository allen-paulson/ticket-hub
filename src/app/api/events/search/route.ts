import { NextRequest } from 'next/server'
import { db } from '@/db'
import { masterEvents, categoryEnum } from '@/db/schema'
import { ilike, or, eq } from 'drizzle-orm'

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') ?? ''
  const category = request.nextUrl.searchParams.get('category') ?? ''

  if (category) {
    const validCategories = categoryEnum.enumValues
    if (!validCategories.includes(category as typeof validCategories[number])) {
      return Response.json([])
    }
    const results = await db
      .select()
      .from(masterEvents)
      .where(eq(masterEvents.category, category as typeof validCategories[number]))
      .limit(20)
    return Response.json(results)
  }

  if (!q) {
    const results = await db.select().from(masterEvents).limit(10)
    return Response.json(results)
  }

  const results = await db
    .select()
    .from(masterEvents)
    .where(
      or(
        ilike(masterEvents.title, `%${q}%`),
        ilike(masterEvents.description, `%${q}%`),
      ),
    )
    .limit(10)

  return Response.json(results)
}
