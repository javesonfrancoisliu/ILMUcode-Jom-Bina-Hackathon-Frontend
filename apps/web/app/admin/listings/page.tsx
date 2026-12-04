/**
 * Admin Flagged Listings Page
 */

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

// Mocked flagged listings
const mockFlaggedListings = [
  {
    id: '1',
    property_name: 'Room @ Bangi',
    agent_name: 'PropSell',
    flag_reason: 'Duplicate photos detected',
    report_count: 2,
    status: 'flagged' as const,
  },
  {
    id: '2',
    property_name: 'Room @ Setapak',
    agent_name: 'AgenProperty',
    flag_reason: 'Pricing outlier (RM 1000/month)',
    report_count: 1,
    status: 'flagged' as const,
  },
]

export default function ListingsModerationPage() {
  const [isLoading] = useState(false)

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-headline-lg text-on-surface">Flagged Listings</h1>
        <p className="text-on-surface-variant mt-2">
          {mockFlaggedListings.length} listings require review
        </p>
      </div>

      {/* Listings */}
      <div className="space-y-3">
        {mockFlaggedListings.map((listing) => (
          <Card key={listing.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-on-surface">
                    {listing.property_name}
                  </h3>
                  <p className="text-sm text-on-surface-variant mt-1">
                    Agent: {listing.agent_name}
                  </p>
                  <p className="text-sm text-warning mt-2">
                    {listing.flag_reason}
                  </p>
                  <div className="flex gap-2 mt-3">
                    <Badge variant="warning">
                      {listing.report_count} report{listing.report_count !== 1 ? 's' : ''}
                    </Badge>
                  </div>
                </div>

                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    variant="destructive"
                    onClick={() => console.log('Hide:', listing.id)}
                  >
                    Hide Listing
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => console.log('Keep:', listing.id)}
                  >
                    Keep
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
