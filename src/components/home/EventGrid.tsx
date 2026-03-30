import { Frown } from "lucide-react";
import EventCard from "./EventCard";
import type { MasterEvent } from "@/db/schema";

interface EventGridProps {
  events: MasterEvent[];
}

export default function EventGrid({ events }: EventGridProps) {
  if (events.length === 0) {
    return (
      <div className="py-16 text-center text-muted-foreground flex items-center justify-center flex-col">
        <Frown color="#c02a2a" width={60} height={60} className="mb-3" />
        <p className="text-base">No events found in this city.</p>
        <p className="text-sm mt-1">
          Try selecting a different city or category.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}
