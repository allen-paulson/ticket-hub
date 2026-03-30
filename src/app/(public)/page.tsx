import { cookies } from "next/headers";
import { db } from "@/db";
import { masterEvents, venues, showtimes } from "@/db/schema";
import { eq, inArray, and } from "drizzle-orm";
import HeroBanner from "@/components/home/HeroBanner";
import CategoryFilter from "@/components/home/CategoryFilter";
import EventGrid from "@/components/home/EventGrid";
import FeaturedCarousel from "@/components/home/FeaturedCarousel";
import type { MasterEvent } from "@/db/schema";

interface HomePageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const cookieStore = await cookies();
  const selectedCity = cookieStore.get("tickethub_city")?.value ?? "Kochi";
  const { category: categoryFilter } = await searchParams;

  const cityVenues = await db
    .select({ id: venues.id })
    .from(venues)
    .where(eq(venues.city, selectedCity));

  const venueIds = cityVenues.map((v) => v.id);

  let events: MasterEvent[] = [];
  let eventIds: string[] = [];

  if (venueIds.length > 0) {
    const cityShowtimes = await db
      .select({ masterEventId: showtimes.masterEventId })
      .from(showtimes)
      .where(inArray(showtimes.venueId, venueIds));

    eventIds = [...new Set(cityShowtimes.map((s) => s.masterEventId))];

    if (eventIds.length > 0) {
      events = await db
        .select()
        .from(masterEvents)
        .where(inArray(masterEvents.id, eventIds));
    }
  }

  const filteredEvents = categoryFilter
    ? events.filter((e) => e.category === categoryFilter)
    : events;

  const featuredEvents =
    eventIds.length > 0
      ? await db
          .select()
          .from(masterEvents)
          .where(
            and(
              inArray(masterEvents.id, eventIds),
              eq(masterEvents.isFeatured, true),
            ),
          )
      : [];

  return (
    <div>
      <HeroBanner city={selectedCity} />
      <div className="container mx-auto px-4">
        <FeaturedCarousel events={featuredEvents} />
        <div className="py-4">
          <CategoryFilter selected={categoryFilter} />
        </div>
        <div className="pb-4">
          <EventGrid events={filteredEvents} />
        </div>
      </div>
    </div>
  );
}
