"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MapPin, ChevronDown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { setCity } from "@/app/actions";

const CITIES = ["Kochi", "Mumbai", "Delhi", "Bangalore"];

interface CitySelectorProps {
  currentCity: string;
}

export default function CitySelector({ currentCity }: CitySelectorProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSelect(city: string) {
    startTransition(async () => {
      await setCity(city);
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-1 text-sm font-medium"
        disabled={isPending}
      >
        <MapPin className="h-4 w-4 text-primary" />
        <span>{currentCity}</span>
        <ChevronDown className="h-3 w-3 opacity-60" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xs lg:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Select City</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 py-2">
            {CITIES.map((city) => (
              <Button
                key={city}
                variant={city === currentCity ? "default" : "outline"}
                className={`h-32 ${
                  city === currentCity
                    ? "bg-primary text-primary-foreground"
                    : ""
                }`}
                onClick={() => handleSelect(city)}
                disabled={isPending}
              >
                {city}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
