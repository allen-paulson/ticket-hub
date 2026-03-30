"use client";
import { useState, useEffect, useCallback, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { TimePicker } from "@/components/ui/time-picker";
import { Separator } from "@/components/ui/separator";
import { createShowtime } from "@/app/admin/showtimes/actions";
import EventSearchResult from "./EventSearchResult";
import CreateMasterEventForm from "./CreateMasterEventForm";
import type { MasterEvent } from "@/db/schema";
import { ArrowLeft, Check } from "lucide-react";

type Step = "search" | "showtime" | "success";

export default function EventSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MasterEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<MasterEvent | null>(null);
  const [step, setStep] = useState<Step>("search");
  const [isPending, startTransition] = useTransition();

  // Showtime form state
  const [showDate, setShowDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [priceRegular, setPriceRegular] = useState("200");
  const [pricePremium, setPricePremium] = useState("350");

  const searchEvents = useCallback(async (q: string) => {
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
    const timer = setTimeout(() => searchEvents(query), 300);
    return () => clearTimeout(timer);
  }, [query, searchEvents]);

  function handleSelectEvent(event: MasterEvent) {
    setSelectedEvent(event);
    setShowCreateForm(false);
    setStep("showtime");
  }

  function handleSubmitShowtime(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEvent) return;
    startTransition(async () => {
      await createShowtime({
        masterEventId: selectedEvent.id,
        showDate,
        startTime,
        priceRegular,
        pricePremium,
      });
    });
  }

  if (step === "success") {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
          <Check className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Showtime Created!</h2>
        <p className="text-muted-foreground mb-6">
          Your showtime has been added successfully.
        </p>
        <Button asChild>
          <Link href="/admin/dashboard">View Dashboard</Link>
        </Button>
      </div>
    );
  }

  if (step === "showtime" && selectedEvent) {
    return (
      <div className="overflow-y-auto">
        <button
          onClick={() => setStep("search")}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to search
        </button>

        <div className="border border-border rounded-lg p-4 mb-6 flex gap-3 items-start">
          {selectedEvent.posterUrl && (
            <img
              src={selectedEvent.posterUrl}
              alt={selectedEvent.title}
              className="w-12 h-16 object-cover rounded"
            />
          )}
          <div>
            <p className="font-semibold">{selectedEvent.title}</p>
            <p className="text-sm text-muted-foreground capitalize">
              {selectedEvent.category}
            </p>
          </div>
        </div>

        <h2 className="text-lg font-semibold mb-4">Showtime Details</h2>
        <form onSubmit={handleSubmitShowtime} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Date</Label>
            <DatePicker
              value={showDate}
              onChange={setShowDate}
              disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Start Time</Label>
            <TimePicker value={startTime} onChange={setStartTime} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="priceRegular">Regular Price (₹)</Label>
              <Input
                id="priceRegular"
                type="number"
                value={priceRegular}
                onChange={(e) => setPriceRegular(e.target.value)}
                min="0"
                step="0.01"
                required
                className="h-10 rounded"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pricePremium">Premium Price (₹)</Label>
              <Input
                id="pricePremium"
                type="number"
                value={pricePremium}
                onChange={(e) => setPricePremium(e.target.value)}
                min="0"
                step="0.01"
                required
                className="h-10 rounded"
              />
            </div>
          </div>

          <Button
            type="submit"
            className="bg-primary text-primary-foreground rounded"
            disabled={isPending || !showDate || !startTime}
            size={"lg"}
          >
            {isPending ? "Creating..." : "Create Showtime"}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <>
      <h2 className="text-sm font-normal mb-1">Search for an Event</h2>
      <Input
        placeholder="Search movies, concerts, sports..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setShowCreateForm(false);
        }}
        className="h-10 rounded mb-4"
      />

      <div className="overflow-y-auto flex-1">
        {loading && (
          <p className="text-sm text-muted-foreground text-center py-4">
            Searching...
          </p>
        )}

        {!loading && results.length > 0 && (
          <div className="space-y-2 mb-4">
            {results.map((event) => (
              <EventSearchResult
                key={event.id}
                event={event}
                onSelect={handleSelectEvent}
              />
            ))}
          </div>
        )}

        {!loading && query.length > 0 && results.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4 mb-4">
            No events found for &quot;{query}&quot;
          </p>
        )}

        {query.length > 0 && !loading && (
          <>
            <Separator className="my-4" />
            <div className="text-center">
              {!showCreateForm ? (
                <Button
                  variant="outline"
                  onClick={() => setShowCreateForm(true)}
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  + Create New Event
                </Button>
              ) : (
                <div className="text-left">
                  <h3 className="font-semibold mb-4">Create New Event</h3>
                  <CreateMasterEventForm
                    defaultTitle={query}
                    onCreated={handleSelectEvent}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
