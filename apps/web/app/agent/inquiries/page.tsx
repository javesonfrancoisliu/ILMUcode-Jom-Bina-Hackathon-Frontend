/**
 * Agent Inquiries Page
 */

'use client'

import { useState } from 'react'
import { InquiryList, type Inquiry } from '@/components/agent/InquiryList'
import { QuoteSheet } from '@/components/agent/QuoteSheet'
import { QuotaMeter } from '@/components/listing/QuotaMeter'
import { Card, CardContent } from '@/components/ui/card'

// Mocked inquiries
const mockInquiries: Inquiry[] = [
  {
    id: '1',
    student_name: 'Aina',
    unit_name: 'Sunset Villa · Room 3',
    message: 'Hi, is the room still available for January?',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    match_score: 86,
    status: 'new' as const,
  },
  {
    id: '2',
    student_name: 'Daniel',
    unit_name: 'Vista Heights · Room 2',
    message: 'Can you tell me more about the amenities?',
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    match_score: 72,
    status: 'new' as const,
  },
]

export default function InquiriesPage() {
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry>(mockInquiries[0])
  const [showQuoteSheet, setShowQuoteSheet] = useState(false)

  const quota = { used: 6, limit: 10 }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-headline-lg text-on-surface">Inquiries</h1>
        <p className="text-on-surface-variant mt-1">
          {mockInquiries.length} new inquiries
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Inquiries List */}
        <div className="lg:col-span-1">
          <h2 className="text-title-lg mb-4">Messages</h2>
          <InquiryList
            inquiries={mockInquiries}
            selectedId={selectedInquiry?.id}
            onSelect={setSelectedInquiry}
          />
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          {selectedInquiry && (
            <>
              {/* Inquiry Details */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-title-lg mb-4">
                    {selectedInquiry.unit_name}
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-on-surface-variant">From</p>
                      <p className="text-base font-medium text-on-surface">
                        {selectedInquiry.student_name}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-on-surface-variant">Message</p>
                      <p className="text-base text-on-surface mt-2">
                        {selectedInquiry.message}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quota & Send Button */}
              <div className="space-y-4">
                <h3 className="text-title-lg">Send a Quote</h3>
                <QuotaMeter quotes={quota} />
                <button
                  onClick={() => setShowQuoteSheet(true)}
                  className="w-full min-h-[48px] rounded-lg bg-primary text-on-primary text-label-lg hover:opacity-90 transition-opacity duration-state-change"
                >
                  Send Quote ({quota.limit - quota.used} remaining)
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Quote Sheet */}
      <QuoteSheet
        inquiry={selectedInquiry}
        isOpen={showQuoteSheet}
        onClose={() => setShowQuoteSheet(false)}
        onSubmit={async (data) => {
          console.log('Quote submitted:', data)
          setShowQuoteSheet(false)
        }}
      />
    </div>
  )
}
