"use client";

import * as React from "react";
import { ClockIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TimePickerProps {
  value: string; // "HH:mm" or ""
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const HOURS = Array.from({ length: 24 }, (_, i) =>
  String(i).padStart(2, "0")
);
const MINUTES = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];

export function TimePicker({
  value,
  onChange,
  placeholder = "Pick a time",
  className,
}: TimePickerProps) {
  const [open, setOpen] = React.useState(false);

  const [hour, minute] = value ? value.split(":") : ["", ""];

  const hourRef = React.useRef<HTMLDivElement>(null);
  const minuteRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    // Scroll selected items into view when popover opens
    setTimeout(() => {
      hourRef.current
        ?.querySelector("[data-selected=true]")
        ?.scrollIntoView({ block: "center" });
      minuteRef.current
        ?.querySelector("[data-selected=true]")
        ?.scrollIntoView({ block: "center" });
    }, 0);
  }, [open]);

  function handleHourSelect(h: string) {
    const m = minute || "00";
    onChange(`${h}:${m}`);
  }

  function handleMinuteSelect(m: string) {
    const h = hour || "00";
    onChange(`${h}:${m}`);
  }

  const displayValue = value
    ? (() => {
        const [h, m] = value.split(":");
        const date = new Date();
        date.setHours(Number(h), Number(m));
        return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      })()
    : null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-10 w-full justify-start text-left font-normal rounded",
            !displayValue && "text-muted-foreground",
            className
          )}
        >
          <ClockIcon className="mr-2 h-4 w-4 shrink-0" />
          {displayValue ?? placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="flex divide-x divide-border">
          {/* Hours */}
          <ScrollArea className="h-52 w-16">
            <div ref={hourRef} className="flex flex-col p-1">
              {HOURS.map((h) => (
                <button
                  key={h}
                  data-selected={h === hour}
                  onClick={() => handleHourSelect(h)}
                  className={cn(
                    "rounded px-2 py-1.5 text-sm text-center hover:bg-accent hover:text-accent-foreground transition-colors",
                    h === hour && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                  )}
                >
                  {h}
                </button>
              ))}
            </div>
          </ScrollArea>

          {/* Minutes */}
          <ScrollArea className="h-52 w-16">
            <div ref={minuteRef} className="flex flex-col p-1">
              {MINUTES.map((m) => (
                <button
                  key={m}
                  data-selected={m === minute}
                  onClick={() => handleMinuteSelect(m)}
                  className={cn(
                    "rounded px-2 py-1.5 text-sm text-center hover:bg-accent hover:text-accent-foreground transition-colors",
                    m === minute && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      </PopoverContent>
    </Popover>
  );
}
