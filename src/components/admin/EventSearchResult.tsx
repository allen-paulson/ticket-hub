import { Button } from "@/components/ui/button";
import type { MasterEvent } from "@/db/schema";

interface EventSearchResultProps {
  event: MasterEvent;
  onSelect: (event: MasterEvent) => void;
}

export default function EventSearchResult({
  event,
  onSelect,
}: EventSearchResultProps) {
  return (
    <div className="flex items-center gap-3 p-3 border border-border rounded hover:bg-muted/50 transition-colors">
      {event.posterUrl && (
        <img
          src={event.posterUrl}
          alt={event.title}
          className="w-10 h-14 object-cover rounded shrink-0"
        />
      )}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm line-clamp-1">{event.title}</p>
        <p className="text-xs text-muted-foreground capitalize">
          {event.category}
        </p>
        {event.durationMinutes && (
          <p className="text-xs text-muted-foreground">
            {event.durationMinutes} min
          </p>
        )}
      </div>
      <Button size="sm" onClick={() => onSelect(event)} className="rounded">
        Select
      </Button>
    </div>
  );
}
