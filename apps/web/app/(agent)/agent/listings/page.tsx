/**
 * Agent Listings Page
 */

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ListingsTable, type Listing } from '@/components/listing/ListingsTable'
import type { ListingStatus } from '@/components/listing/StatusBadge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Mocked listings for Day 1. Day 2: PATCH /units/{id} (or POST /units/{id}/publish) per status change
const INITIAL_LISTINGS: Listing[] = [
  { id: '1', name: 'Sunset Villa · Room 3', rent_sen: 68000, status: 'published', inquiries_count: 4 },
  { id: '2', name: 'Vista Heights · Room 2', rent_sen: 72000, status: 'published', inquiries_count: 2 },
  { id: '3', name: 'Garden Court · Room 1', rent_sen: 65000, status: 'draft', inquiries_count: 0 },
  { id: '4', name: 'Pavilion Square · Room 5', rent_sen: 55000, status: 'paused', inquiries_count: 1 },
  { id: '5', name: 'Sunway Geo Residences · Master Room', rent_sen: 85000, status: 'rented', inquiries_count: 6 },
]

const TABS: { value: ListingStatus; label: string }[] = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'paused', label: 'Paused' },
  { value: 'rented', label: 'Rented' },
  { value: 'archived', label: 'Archived' },
]

const DONE_MESSAGE: Record<ListingStatus, string> = {
  published: 'is now live',
  paused: 'is paused and hidden from students',
  rented: 'is marked as rented',
  archived: 'has been archived',
  draft: 'was restored as a draft',
}

export default function ListingsPage() {
  const [listings, setListings] = useState(INITIAL_LISTINGS)
  const [tab, setTab] = useState<'all' | ListingStatus>('all')
  const [notice, setNotice] = useState<{ id: string; name: string; to: ListingStatus; from: ListingStatus } | null>(null)

  const setStatus = (id: string, to: ListingStatus) =>
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: to } : l)))

  const handleStatusChange = (id: string, to: ListingStatus) => {
    const listing = listings.find((l) => l.id === id)
    if (!listing) return
    setStatus(id, to)
    setNotice({ id, name: listing.name, to, from: listing.status })
  }

  const count = (s: ListingStatus) => listings.filter((l) => l.status === s).length
  // "All" hides archived listings so they don't clutter the main view
  const visible = tab === 'all' ? listings.filter((l) => l.status !== 'archived') : listings.filter((l) => l.status === tab)
  const tabs = TABS.filter((t) => count(t.value) > 0 || t.value === tab)

  return (
    <div className="space-y-2xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-lg">
        <div>
          <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-surface">Your Listings</h1>
          <p className="text-body-md text-on-surface-variant mt-xs">
            {count('published')} live · {listings.length - count('archived')} total
          </p>
        </div>
        <Link href="/agent/listings/new">
          <Button>+ New Listing</Button>
        </Link>
      </div>

      {/* Filters */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as 'all' | ListingStatus)}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="all">All ({listings.length - count('archived')})</TabsTrigger>
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label} ({count(t.value)})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Confirmation with undo */}
      {notice && (
        <div
          role="status"
          className="flex items-center gap-md rounded-lg border border-outline bg-charcoal text-on-charcoal px-lg py-md"
        >
          <p className="text-body-md flex-1">
            <span className="font-semibold">{notice.name}</span> {DONE_MESSAGE[notice.to]}.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatus(notice.id, notice.from)
              setNotice(null)
            }}
            className="text-label-lg text-mint hover:underline"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss"
            className="p-xs rounded-sm hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Table */}
      <ListingsTable listings={visible} onStatusChange={handleStatusChange} />
    </div>
  )
}
