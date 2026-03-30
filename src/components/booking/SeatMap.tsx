"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import SeatButton from "./SeatButton";
import BookingSummary from "./BookingSummary";
import FakePaymentModal from "./FakePaymentModal";
import { calculateTotal } from "@/lib/booking";
import type { Seat } from "@/db/schema";

export type SeatWithStatus = {
  seat: Seat;
  status: "available" | "booked";
};

interface SeatMapProps {
  showtimeId: string;
  seats: SeatWithStatus[];
  priceRegular: string;
  pricePremium: string;
}

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
const PREMIUM_ROWS = new Set(["A", "B", "C", "D"]);

export default function SeatMap({
  showtimeId,
  seats,
  priceRegular,
  pricePremium,
}: SeatMapProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showPayment, setShowPayment] = useState(false);
  const router = useRouter();

  function getSeatByLabel(row: string, num: number) {
    return seats.find(
      (s) => s.seat.rowLabel === row && s.seat.seatNumber === num,
    );
  }

  function toggleSeat(seatId: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(seatId)) {
        next.delete(seatId);
      } else {
        if (next.size >= 4) return prev;
        next.add(seatId);
      }
      return next;
    });
  }

  const selectedSeats = seats.filter((s) => selectedIds.has(s.seat.id));

  const total = calculateTotal(
    selectedSeats.map((s) => ({ seatType: s.seat.seatType })),
    parseFloat(priceRegular),
    parseFloat(pricePremium),
  );

  function handleSuccess(bookingId: string) {
    setShowPayment(false);
    router.push(`/booking/${showtimeId}/confirmation?bookingId=${bookingId}`);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-6 overflow-auto">
        {/* Screen */}
        <div className="grid grid-cols-[minmax(80px,1fr)_450px_minmax(80px,1fr)]">
          <div></div>
          <div className="text-center">
            <div className="mb-1 h-2 rounded-full bg-gradient-to-r from-transparent via-muted-foreground/40 to-transparent" />
            <p className="text-xs text-muted-foreground tracking-widest uppercase">
              Screen
            </p>
          </div>
          <div></div>
        </div>

        {/* Seat Grid */}
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            {ROWS.map((row) => (
              <div
                key={row}
                className="mb-1.5 grid grid-cols-[minmax(80px,1fr)_400px_minmax(80px,1fr)] items-center gap-1 mx-auto"
              >
                <span className="w-5 flex-shrink-0 text-right font-mono text-xs text-muted-foreground justify-self-end me-2">
                  {row}
                </span>
                {/* Aisle */}
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5, 6].map((num) => {
                      const item = getSeatByLabel(row, num);
                      if (!item) {
                        return <div key={num} className="h-7 w-7 opacity-0" />;
                      }
                      const isSelected = selectedIds.has(item.seat.id);
                      const status: "available" | "booked" | "selected" =
                        isSelected ? "selected" : item.status;
                      return (
                        <SeatButton
                          key={num}
                          status={status}
                          label={`${row}${num}`}
                          onClick={() => toggleSeat(item.seat.id)}
                          disabled={
                            !isSelected &&
                            selectedIds.size >= 4 &&
                            status !== "booked"
                          }
                        />
                      );
                    })}
                  </div>
                  <div className="flex gap-1">
                    {[7, 8, 9, 10, 11, 12].map((num) => {
                      const item = getSeatByLabel(row, num);
                      if (!item) {
                        return <div key={num} className="h-7 w-7 opacity-0" />;
                      }
                      const isSelected = selectedIds.has(item.seat.id);
                      const status: "available" | "booked" | "selected" =
                        isSelected ? "selected" : item.status;
                      return (
                        <SeatButton
                          key={num}
                          status={status}
                          label={`${row}${num}`}
                          onClick={() => toggleSeat(item.seat.id)}
                          disabled={
                            !isSelected &&
                            selectedIds.size >= 4 &&
                            status !== "booked"
                          }
                        />
                      );
                    })}
                  </div>
                </div>
                {PREMIUM_ROWS.has(row) ? (
                  <span className="ml-2 flex-shrink-0 text-[10px] text-primary justify-self-start">
                    Premium
                  </span>
                ) : (
                  <div></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex justify-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="h-4 w-4 rounded border border-border bg-background" />
            Available
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-4 w-4 rounded bg-primary" />
            Selected
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-4 w-4 rounded border border-muted bg-muted" />
            Booked
          </div>
        </div>
      </div>

      <aside className="lg:sticky lg:top-24">
        <BookingSummary
          selectedSeats={selectedSeats}
          priceRegular={priceRegular}
          pricePremium={pricePremium}
        />
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">
            {selectedIds.size} seat{selectedIds.size !== 1 ? "s" : ""} selected
            {selectedIds.size === 4 && (
              <span className="ml-1 text-primary">(max)</span>
            )}
          </p>
          <Button
            disabled={selectedIds.size === 0}
            onClick={() => setShowPayment(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Proceed to Pay
          </Button>
        </div>
      </aside>

      {showPayment && (
        <FakePaymentModal
          onSuccess={handleSuccess}
          onClose={() => setShowPayment(false)}
          showtimeId={showtimeId}
          seatIds={[...selectedIds]}
          totalAmount={total}
        />
      )}
    </div>
  );
}
