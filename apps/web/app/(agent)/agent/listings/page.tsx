/**
 * Agent Listings Page
 */

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ListingsTable } from '@/components/listing/ListingsTable'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

// Mocked listings for Day 1
const mockListings = [
  {
    id: '1',
    name: 'Sunset Villa · Room 3',
    rent_sen: 68000,
    status: 'published' as const,
    inquiries_count: 4,
  },
  {
    id: '2',
    name: 'Vista Heights · Room 2',
    rent_sen: 72000,
    status: 'published' as const,
    inquiries_count: 2,
  },
  {
    id: '3',
    name: 'Garden Court · Room 1',
    rent_sen: 65000,
    status: 'draft' as const,
    inquiries_count: 0,
  },
  {
    id: '4',
    name: 'Pavilion Square · Room 5',
    rent_sen: 55000,
    status: 'paused' as const,
    inquiries_count: 1,
  },
]

export default function ListingsPage() {
  const [status, setStatus] = useState<'all' | 'published' | 'draft' | 'paused'>('all')
  const [isLoading] = useState(false)

  const filteredListings =
    status === 'all'
      ? mockListings
      : mockListings.filter((l) => l.status === status)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-h1 font-display font-bold">Your Listings</h1>
        <Link href="/agent/listings/new">
          <Button>+ New Listing</Button>
        </Link>
      </div>

      {/* Filters */}
      <Tabs value={status} onValueChange={(v: any) => setStatus(v)}>
        <TabsList>
          <TabsTrigger value="all">All ({mockListings.length})</TabsTrigger>
          <TabsTrigger value="published">Published ({mockListings.filter(l => l.status === 'published').length})</TabsTrigger>
          <TabsTrigger value="draft">Draft ({mockListings.filter(l => l.status === 'draft').length})</TabsTrigger>
          <TabsTrigger value="paused">Paused ({mockListings.filter(l => l.status === 'paused').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Table */}
      <ListingsTable listings={filteredListings} isLoading={isLoading} />
    </div>
  )
}
