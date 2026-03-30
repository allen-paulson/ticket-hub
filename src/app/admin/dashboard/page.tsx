import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { venues, showtimes, masterEvents } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { MapPin, PlusCircle } from "lucide-react";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const [venue] = await db
    .select()
    .from(venues)
    .where(eq(venues.adminUserId, user.id));

  if (!venue) redirect("/admin/onboarding");

  const venueShowtimes = await db
    .select({ showtime: showtimes, event: masterEvents })
    .from(showtimes)
    .innerJoin(masterEvents, eq(showtimes.masterEventId, masterEvents.id))
    .where(eq(showtimes.venueId, venue.id))
    .orderBy(showtimes.showDate, showtimes.startTime);

  return (
    <div className="p-8">
      {/* Venue info */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">{venue.name}</h1>
        <p className="text-sm text-muted-foreground flex items-center gap-1">
          <MapPin className="h-4 w-4" />
          {venue.address}, {venue.city}
        </p>
      </div>

      {/* Showtimes */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Showtimes</h2>
        <Button
          asChild
          size="sm"
          className="bg-primary text-primary-foreground rounded"
        >
          <Link href="/admin/showtimes/new">
            <PlusCircle className="h-4 w-4 mr-1" />
            Add Showtime
          </Link>
        </Button>
      </div>

      {venueShowtimes.length === 0 ? (
        <div className="border border-dashed border-border rounded-md py-12 text-center text-muted-foreground">
          <p className="mb-3">No showtimes yet.</p>
          <Button asChild size="sm" variant="outline" className="rounded">
            <Link href="/admin/showtimes/new">Add your first showtime</Link>
          </Button>
        </div>
      ) : (
        <div className="border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 font-semibold">Event</th>
                <th className="text-left px-4 py-3 font-semibold">Date</th>
                <th className="text-left px-4 py-3 font-semibold">Time</th>
                <th className="text-left px-4 py-3 font-semibold">Regular</th>
                <th className="text-left px-4 py-3 font-semibold">Premium</th>
              </tr>
            </thead>
            <tbody>
              {venueShowtimes.map(({ showtime, event }) => (
                <tr
                  key={showtime.id}
                  className="border-b border-border last:border-0 hover:bg-muted/20"
                >
                  <td className="px-4 py-3 font-medium">{event.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(showtime.showDate)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatTime(showtime.startTime)}
                  </td>
                  <td className="px-4 py-3">
                    {showtime.priceRegular
                      ? formatCurrency(showtime.priceRegular)
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {showtime.pricePremium
                      ? formatCurrency(showtime.pricePremium)
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
