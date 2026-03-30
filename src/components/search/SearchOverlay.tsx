"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  X,
  Search,
  Film,
  Music,
  Laugh,
  Trophy,
  Mic2,
  Palette,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { MasterEvent } from "@/db/schema";

const CATEGORIES = [
  { label: "Movies", icon: Film, value: "movies" },
  { label: "Concerts", icon: Music, value: "concerts" },
  { label: "Comedy", icon: Laugh, value: "comedy" },
  { label: "Sports", icon: Trophy, value: "sports" },
  { label: "Theatre", icon: Mic2, value: "theatre" },
  { label: "Art", icon: Palette, value: "art" },
];

interface SearchOverlayProps {
  onClose: () => void;
}

export default function SearchOverlay({ onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [results, setResults] = useState<MasterEvent[]>([]);
  const [trending, setTrending] = useState<MasterEvent[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/events/search?q=")
      .then((r) => r.json())
      .then((data: MasterEvent[]) => setTrending(data.slice(0, 6)))
      .catch(() => {});
  }, []);

  const fetchByCategory = useCallback(async (cat: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/events/search?category=${encodeURIComponent(cat)}`,
      );
      const data: MasterEvent[] = await res.json();
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const search = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/events/search?q=${encodeURIComponent(q)}`);
      const data: MasterEvent[] = await res.json();
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCategory) return;
    const timer = setTimeout(() => search(query), 300);
    return () => clearTimeout(timer);
  }, [query, search, selectedCategory]);

  const handleCategoryClick = (value: string) => {
    if (selectedCategory === value) {
      setSelectedCategory(null);
      setResults([]);
    } else {
      setSelectedCategory(value);
      setQuery("");
      fetchByCategory(value);
    }
  };

  const isFiltering = query.length >= 2 || selectedCategory !== null;
  const displayEvents = isFiltering ? results : trending;

  const sectionLabel = selectedCategory
    ? (CATEGORIES.find((c) => c.value === selectedCategory)?.label ??
      selectedCategory)
    : query.length >= 2
      ? "Results"
      : "Trending";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="absolute top-0 left-0 right-0 bg-background shadow-xl max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                autoFocus
                placeholder="Search events, concerts, sports..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedCategory(null);
                }}
                className="pl-9 h-10 rounded-md"
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={onClose}
              className="size-10 rounded-md"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {CATEGORIES.map(({ label, icon: Icon, value }) => {
              const active = selectedCategory === value;
              return (
                <button
                  key={value}
                  onClick={() => handleCategoryClick(value)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm border transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:border-primary hover:text-primary"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">
              {sectionLabel}
            </h3>

            {!loading && displayEvents.length === 0 && isFiltering && (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No events found
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {displayEvents.map((event) => (
                <Link
                  key={event.id}
                  href={`/events/${event.slug}`}
                  onClick={onClose}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  {event.posterUrl && (
                    <img
                      src={event.posterUrl}
                      alt={event.title}
                      className="w-12 h-16 object-cover rounded"
                    />
                  )}
                  <div>
                    <p className="font-medium text-sm line-clamp-1">
                      {event.title}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {event.category}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {loading && (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Searching...
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
