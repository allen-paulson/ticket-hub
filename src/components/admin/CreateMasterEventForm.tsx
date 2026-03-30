'use client'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createMasterEvent } from '@/app/admin/showtimes/actions'
import type { MasterEvent } from '@/db/schema'

const CATEGORIES = [
  { value: 'movies', label: 'Movies' },
  { value: 'concerts', label: 'Concerts' },
  { value: 'comedy', label: 'Comedy' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
  { value: 'art', label: 'Art' },
] as const

interface CreateMasterEventFormProps {
  defaultTitle: string
  onCreated: (event: MasterEvent) => void
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export default function CreateMasterEventForm({
  defaultTitle,
  onCreated,
}: CreateMasterEventFormProps) {
  const [title, setTitle] = useState(defaultTitle)
  const [category, setCategory] = useState<typeof CATEGORIES[number]['value']>('movies')
  const [description, setDescription] = useState('')
  const [posterUrl, setPosterUrl] = useState('')
  const [durationMinutes, setDurationMinutes] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try {
        const event = await createMasterEvent({
          title,
          slug: slugify(title) + '-' + Date.now(),
          category,
          description: description || undefined,
          posterUrl: posterUrl || undefined,
          durationMinutes: durationMinutes ? parseInt(durationMinutes) : undefined,
        })
        onCreated(event)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create event')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="title">Event Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label>Category</Label>
        <Select
          value={category}
          onValueChange={(v) => setCategory(v as typeof category)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="posterUrl">Poster URL</Label>
        <Input
          id="posterUrl"
          value={posterUrl}
          onChange={(e) => setPosterUrl(e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="duration">Duration (minutes)</Label>
        <Input
          id="duration"
          type="number"
          value={durationMinutes}
          onChange={(e) => setDurationMinutes(e.target.value)}
          placeholder="e.g. 120"
          min={1}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        type="submit"
        className="w-full bg-primary text-primary-foreground"
        disabled={isPending}
      >
        {isPending ? 'Creating...' : 'Create Event'}
      </Button>
    </form>
  )
}
