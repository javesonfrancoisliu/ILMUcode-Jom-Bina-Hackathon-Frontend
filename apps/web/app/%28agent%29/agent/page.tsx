/**
 * Agent Dashboard Page
 */

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCards } from '@/components/agent/StatCards'
import { QuotaMeter } from '@/components/listing/QuotaMeter'
import { ListingsTable } from '@/components/listing/ListingsTable'

// Mocked dashboard data for Day 1
const mockDashboard = {
  agent_name: 'Faizal Properties',
  plan: 'FREE',
  stats: {
    views: 1284,
    inquiries: 37,
    quotes: 12,
    contacts: 8,
  },
  quota: {
    listings: { used: 4, limit: 5 },
    quotes: { used: 6, limit: 10 },
  },
  recent_listings: [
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
  ],
}

export default function AgentDashboard() {
  const [isLoading] = useState(false)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-display font-bold">{mockDashboard.agent_name}</h1>
          <p className="text-text-secondary mt-1">Plan: {mockDashboard.plan}</p>
        </div>
        <Link href="/agent/listings/new">
          <Button size="lg">+ New Listing</Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div>
        <h2 className="text-h3 font-display font-semibold mb-4">Overview</h2>
        <StatCards stats={mockDashboard.stats} isLoading={isLoading} />
      </div>

      {/* Quota Meter */}
      <div className="max-w-md">
        <h2 className="text-h3 font-display font-semibold mb-4">Quota Status</h2>
        <QuotaMeter
          listings={mockDashboard.quota.listings}
          quotes={mockDashboard.quota.quotes}
          onUpgrade={() => window.location.href = '/agent/billing'}
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Link href="/agent/listings/new">
              <Button>Create Listing</Button>
            </Link>
            <Link href="/agent/inquiries">
              <Button variant="secondary">View Inquiries</Button>
            </Link>
            <Link href="/agent/contact-requests">
              <Button variant="secondary">Contact Requests</Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Listings */}
      <div>
        <h2 className="text-h3 font-display font-semibold mb-4">Your Listings</h2>
        <ListingsTable
          listings={mockDashboard.recent_listings}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
