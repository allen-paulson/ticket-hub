"use client";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutGrid,
  Film,
  Music,
  Laugh,
  Trophy,
  Mic2,
  Palette,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES: { label: string; value: string; icon: LucideIcon }[] = [
  { label: "All", value: "", icon: LayoutGrid },
  { label: "Movies", value: "movies", icon: Film },
  { label: "Concerts", value: "concerts", icon: Music },
  { label: "Comedy", value: "comedy", icon: Laugh },
  { label: "Sports", value: "sports", icon: Trophy },
  { label: "Theatre", value: "theatre", icon: Mic2 },
  { label: "Art", value: "art", icon: Palette },
];

interface CategoryFilterProps {
  selected?: string;
}

export default function CategoryFilter({ selected }: CategoryFilterProps) {
  const router = useRouter();
  const pathname = usePathname();

  function handleClick(value: string) {
    const params = new URLSearchParams();
    if (value) params.set("category", value);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-2 min-w-max">
        {CATEGORIES.map(({ label, value, icon: Icon }) => {
          const isActive = (selected ?? "") === value;
          return (
            <button
              key={value}
              onClick={() => handleClick(value)}
              className={cn(
                "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors whitespace-nowrap",
                isActive
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground border-border hover:border-primary hover:text-primary",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
