import EventSearch from "@/components/admin/EventSearch";

export default function NewShowtimePage() {
  return (
    <>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-1">Add Showtime</h1>
        <p className="text-sm text-muted-foreground">
          Search for an existing event or create a new one, then set the
          showtime details.
        </p>
      </div>

      <div className="flex-1 flex flex-col px-8 pb-4 min-h-0">
        <EventSearch />
      </div>
    </>
  );
}
