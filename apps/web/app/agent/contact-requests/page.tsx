/**
 * Agent Contact Requests Page
 */

'use client'

import { useState } from 'react'
import { ContactInbox } from '@/components/contact/ContactInbox'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Mocked contact requests
const mockRequests = [
  {
    id: '1',
    student_name: 'Aina',
    university: 'Sunway University',
    unit: 'Sunset Villa · Room 3',
    status: 'new' as const,
    created_at: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    phone: '+60123456789',
  },
  {
    id: '2',
    student_name: 'Daniel',
    university: 'UM',
    unit: 'Vista Heights · Room 2',
    status: 'contacted' as const,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    phone: '+60198765432',
  },
  {
    id: '3',
    student_name: 'Priya',
    university: 'Sunway University',
    unit: 'Sunset Villa · Room 1',
    status: 'contacted' as const,
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    phone: '+60111222333',
  },
]

export default function ContactRequestsPage() {
  const [status, setStatus] = useState<'all' | 'new' | 'contacted' | 'closed'>('all')

  const filteredRequests =
    status === 'all'
      ? mockRequests
      : mockRequests.filter((r) => r.status === status)

  const newCount = mockRequests.filter((r) => r.status === 'new').length

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-h1 font-display font-bold">Contact Requests</h1>
        {newCount > 0 && (
          <p className="text-semantic-warning mt-1">
            {newCount} new request{newCount !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {/* Filters */}
      <Tabs value={status} onValueChange={(v: any) => setStatus(v)}>
        <TabsList>
          <TabsTrigger value="all">All ({mockRequests.length})</TabsTrigger>
          <TabsTrigger value="new">New ({newCount})</TabsTrigger>
          <TabsTrigger value="contacted">
            Contacted ({mockRequests.filter(r => r.status === 'contacted').length})
          </TabsTrigger>
          <TabsTrigger value="closed">
            Closed ({mockRequests.filter(r => r.status === 'closed').length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* List */}
      <ContactInbox
        requests={filteredRequests}
        onMarkContacted={(id) => {
          console.log('Marked as contacted:', id)
        }}
      />
    </div>
  )
}
