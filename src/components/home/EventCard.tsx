import Link from "next/link";
import type { MasterEvent } from "@/db/schema";

const CATEGORY_CONFIG: Record<
  string,
  { label: string; color: string; icon: string }
> = {
  movies: { label: "Movie", color: "#60a5fa", icon: "🎬" },
  concerts: { label: "Concert", color: "#c084fc", icon: "🎵" },
  comedy: { label: "Comedy", color: "#fbbf24", icon: "😂" },
  sports: { label: "Sports", color: "#4ade80", icon: "⚡" },
  theatre: { label: "Theatre", color: "#f472b6", icon: "🎭" },
  art: { label: "Art", color: "#fb923c", icon: "🎨" },
};

interface EventCardProps {
  event: MasterEvent;
}

export default function EventCard({ event }: EventCardProps) {
  const cfg = CATEGORY_CONFIG[event.category] ?? {
    label: event.category,
    color: "#eb4e62",
    icon: "✦",
  };

  return (
    <Link href={`/events/${event.slug}`} className="group block select-none">
      <article className="relative aspect-2/3 rounded-2xl overflow-hidden bg-zinc-900 cursor-pointer shadow-md will-change-transform group hover:shadow-xl hover:-translate-y-px transition-all duration-500 ease-out">
        {/* ── Poster ── */}
        {event.posterUrl ? (
          <img
            src={event.posterUrl}
            alt={event.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-800">
            <span className="text-5xl opacity-20">{cfg.icon}</span>
            <span className="text-zinc-600 text-[10px] tracking-[0.2em] uppercase font-medium">
              No Poster
            </span>
          </div>
        )}

        {/* ── Persistent bottom gradient ── */}
        <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/30 to-transparent pointer-events-none" />

        {/* ── Category pill (top-left) ── */}
        <div className="absolute top-3 left-3">
          <span
            className="inline-flex items-center gap-1 text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full backdrop-blur-md leading-none"
            style={{
              background: `${cfg.color}1a`,
              color: cfg.color,
              border: `1px solid ${cfg.color}44`,
            }}
          >
            {cfg.icon}&nbsp;{cfg.label}
          </span>
        </div>

        {/* ── Bottom info ── */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          {/* Title — always visible, brand accent on hover */}
          <h3
            className="text-white font-bold text-sm leading-snug line-clamp-2 mb-2 transition-colors duration-300 [@media(hover:hover)]:group-hover:text-brand"
            style={{ textShadow: "0 1px 10px rgba(0,0,0,0.9)" }}
          >
            {event.title}
          </h3>

          {/* Reveal layer — always visible on mobile, slides up on hover on desktop */}
          <div className="flex flex-col gap-2 transition-all duration-300 ease-out [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0">
            {/* Duration */}
            {event.durationMinutes && (
              <div className="flex items-center gap-1.5">
                <svg
                  className="w-3 h-3 shrink-0 text-zinc-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path strokeLinecap="round" d="M12 6v6l3.5 2" />
                </svg>
                <span className="text-zinc-400 text-xs">
                  {event.durationMinutes} min
                </span>
              </div>
            )}

            {/* Book Now CTA */}
            <span
              className="inline-flex items-center gap-1.5 self-start text-[10px] font-bold tracking-[0.12em] uppercase px-3 py-1.5 rounded-full"
              style={{ background: "#eb4e62", color: "#fff" }}
            >
              Book Tickets
              <svg
                className="w-3 h-3"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
