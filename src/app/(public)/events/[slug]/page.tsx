import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { db } from '@/db'
import { masterEvents, venues, showtimes } from '@/db/schema'
import { eq, and, inArray } from 'drizzle-orm'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import VenueShowtimeList from '@/components/events/VenueShowtimeList'
import { Clock } from 'lucide-react'

interface EventPageProps {
  params: Promise<{ slug: string }>
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params
  const cookieStore = await cookies()
  const selectedCity = cookieStore.get('tickethub_city')?.value ?? 'Kochi'

  const [event] = await db
    .select()
    .from(masterEvents)
    .where(eq(masterEvents.slug, slug))

  if (!event) notFound()

  const cityVenues = await db
    .select()
    .from(venues)
    .where(eq(venues.city, selectedCity))

  const venueIds = cityVenues.map((v) => v.id)

  const eventShowtimes =
    venueIds.length > 0
      ? await db
          .select({ showtime: showtimes, venue: venues })
          .from(showtimes)
          .innerJoin(venues, eq(showtimes.venueId, venues.id))
          .where(
            and(
              eq(showtimes.masterEventId, event.id),
              inArray(showtimes.venueId, venueIds),
            ),
          )
          .orderBy(showtimes.showDate, showtimes.startTime)
      : []

  const CATEGORY_COLORS: Record<string, string> = {
    movies: 'bg-blue-100 text-blue-800',
    concerts: 'bg-purple-100 text-purple-800',
    comedy: 'bg-yellow-100 text-yellow-800',
    sports: 'bg-green-100 text-green-800',
    theatre: 'bg-pink-100 text-pink-800',
    art: 'bg-orange-100 text-orange-800',
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Poster */}
        <div className="md:col-span-1">
          <div className="rounded-xl overflow-hidden aspect-[2/3] bg-muted shadow-lg">
            {event.posterUrl ? (
              <img
                src={event.posterUrl}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                No Image
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="md:col-span-2">
          <span
            className={`inline-block text-xs px-2.5 py-1 rounded-full font-medium capitalize mb-3 ${CATEGORY_COLORS[event.category] ?? 'bg-gray-100 text-gray-800'}`}
          >
            {event.category}
          </span>
          <h1 className="text-3xl font-bold mb-3">{event.title}</h1>

          {event.durationMinutes && (
            <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-4">
              <Clock className="h-4 w-4" />
              <span>{event.durationMinutes} minutes</span>
            </div>
          )}

          {event.description && (
            <p className="text-muted-foreground leading-relaxed mb-6">
              {event.description}
            </p>
          )}

          <Separator className="my-6" />

          <h2 className="text-xl font-semibold mb-4">
            Book tickets in {selectedCity}
          </h2>

          <VenueShowtimeList showtimes={eventShowtimes} eventSlug={event.slug} />
        </div>
      </div>
    </div>
  )
}
