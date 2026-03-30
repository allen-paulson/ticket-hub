'use client'
import { useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import SearchOverlay from '@/components/search/SearchOverlay'

interface HeroBannerProps {
  city: string
}

export default function HeroBanner({ city }: HeroBannerProps) {
  const [showSearch, setShowSearch] = useState(false)

  return (
    <>
      <div
        className="relative py-20 px-4 text-white text-center"
        style={{
          background:
            'linear-gradient(135deg, #eb4e62 0%, #c0392b 60%, #8e1a2e 100%)',
        }}
      >
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="relative max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 tracking-tight">
            What&apos;s happening in <span className="underline decoration-white/50">{city}</span>
          </h1>
          <p className="text-lg text-white/80 mb-8">
            Discover events, concerts, sports and more.
          </p>
          <div
            className="relative max-w-xl mx-auto cursor-pointer"
            onClick={() => setShowSearch(true)}
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
            <Input
              readOnly
              placeholder="Search for events, movies, concerts..."
              className="pl-10 h-12 text-base bg-white text-foreground cursor-pointer"
            />
          </div>
        </div>
      </div>

      {showSearch && <SearchOverlay onClose={() => setShowSearch(false)} />}
    </>
  )
}
