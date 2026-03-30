"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { MasterEvent } from "@/db/schema";

interface FeaturedCarouselProps {
  events: MasterEvent[];
}

export default function FeaturedCarousel({ events }: FeaturedCarouselProps) {
  if (events.length === 0) return null;

  return (
    <section className="py-8">
      <div className="mb-4 px-1">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
          Featured Events
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Don&apos;t miss what&apos;s trending
        </p>
      </div>

      <Carousel opts={{ loop: true }} className="w-full">
        <CarouselContent>
          {events.map((event) => (
            <CarouselItem key={event.id}>
              <Link href={`/events/${event.slug}`} className="block">
                <div className="relative aspect-[16/8] lg:aspect-[16/6] rounded-xl overflow-hidden">
                  <img
                    src={
                      event.posterUrl ?? "https://unsplash.it/1200/800?random=0"
                    }
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-6">
                    <Badge className="mb-2 capitalize bg-primary text-primary-foreground">
                      {event.category}
                    </Badge>
                    <h3 className="text-white text-xl sm:text-2xl font-bold leading-tight">
                      {event.title}
                    </h3>
                    {event.description && (
                      <p className="text-white/70 text-sm mt-1 line-clamp-2 max-w-lg">
                        {event.description}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2" aria-haspopup={false} />
        <CarouselNext className="right-2" aria-haspopup={false} />
      </Carousel>
    </section>
  );
}
