/**
 * Admin Verifications Page
 */

'use client'

import { useState } from 'react'
import { VerificationTable } from '@/components/admin/VerificationTable'

// Mocked verifications
const mockVerifications = [
  {
    id: '1',
    agent_name: 'Faizal Properties',
    agency: 'Faizal Properties Sdn Bhd',
    ren: 'REN 12345',
    ssm: 'SSM 0021',
    submitted_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending' as const,
  },
  {
    id: '2',
    agent_name: 'Urban Nest',
    agency: 'Urban Nest Properties',
    ren: 'REN 55221',
    ssm: 'SSM 0087',
    submitted_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending' as const,
  },
]

export default function VerificationsPage() {
  const [isLoading] = useState(false)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-headline-lg text-on-surface">Agent Verifications</h1>
        <p className="text-on-surface-variant mt-2">
          {mockVerifications.length} pending verification{mockVerifications.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Table */}
      <VerificationTable
        verifications={mockVerifications}
        isLoading={isLoading}
        onApprove={(id) => {
          console.log('Approved:', id)
        }}
        onReject={(id, reason) => {
          console.log('Rejected:', id, reason)
        }}
      />
    </div>
  )
}
