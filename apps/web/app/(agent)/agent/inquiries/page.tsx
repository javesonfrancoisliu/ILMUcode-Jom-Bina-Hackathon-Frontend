'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { InquiryList, type Inquiry } from '@/components/agent/InquiryList'
import { QuoteSheet, type QuoteFormData } from '@/components/agent/QuoteSheet'
import { QuotaMeter } from '@/components/listing/QuotaMeter'
import { api } from '@/lib/api'
import { AGENT_LIST_LIMIT, formatApiErrorMessage } from '@/lib/agent-helpers'
import { qk } from '@/lib/queries'
import {
  AgentInquiriesPageSchema,
  AgentQuotaOutSchema,
  QuoteCreateSchema,
  QuoteOutSchema,
  type AgentInquiryOut,
} from '@/lib/schemas'
import { formatMoney } from '@/lib/utils'

function toInquiryCard(item: AgentInquiryOut): Inquiry {
  return {
    id: item.inquiry_id,
    student_name: item.student_name || item.student_id,
    student_university: item.student_university,
    unit_name: item.unit_title || item.unit_id,
    message: item.message || `${item.intent} inquiry`,
    created_at: item.created_at,
    status: item.status === 'open' ? 'new' : item.status === 'quoted' ? 'responded' : 'closed',
    quote_status: item.quote_status,
  }
}

export default function InquiriesPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showQuoteSheet, setShowQuoteSheet] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const inquiriesQuery = useQuery({
    queryKey: qk.agent.inquiries(),
    queryFn: async () =>
      AgentInquiriesPageSchema.parse(
        await api<unknown>(`/agent/inquiries?limit=${AGENT_LIST_LIMIT}`)
      ),
  })

  const quotaQuery = useQuery({
    queryKey: qk.agent.quota(),
    queryFn: async () => AgentQuotaOutSchema.parse(await api<unknown>('/agent/quota')),
  })

  const rawInquiries = useMemo(() => inquiriesQuery.data?.data ?? [], [inquiriesQuery.data])
  const selectedRaw = useMemo(
    () =>
      rawInquiries.find((item) => item.inquiry_id === selectedId) || rawInquiries[0] || null,
    [rawInquiries, selectedId]
  )

  const inquiryCards = useMemo(() => rawInquiries.map(toInquiryCard), [rawInquiries])

  const sendQuoteMutation = useMutation({
    mutationFn: async (payload: QuoteFormData) => {
      if (!selectedRaw) {
        throw new Error('Select an inquiry first.')
      }
      const validated = QuoteCreateSchema.parse(payload)
      const data = await api<unknown>(`/inquiries/${selectedRaw.inquiry_id}/quotes`, {
        method: 'POST',
        body: JSON.stringify(validated),
      })
      return QuoteOutSchema.parse(data)
    },
    onSuccess: (quote) => {
      setNotice(`Quote sent. ${quote.credits_remaining} monthly quote credits remaining.`)
      queryClient.invalidateQueries({ queryKey: qk.agent.inquiries() })
      queryClient.invalidateQueries({ queryKey: qk.agent.quota() })
      queryClient.invalidateQueries({ queryKey: qk.agent.billing() })
      queryClient.invalidateQueries({ queryKey: qk.agent.dashboard() })
    },
  })

  const openCount = rawInquiries.filter((item) => item.status === 'open').length
  const quota = quotaQuery.data

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-headline-lg text-on-surface">Inquiries</h1>
        <p className="text-on-surface-variant mt-1">{openCount} open inquiries</p>
      </div>

      {(inquiriesQuery.error || quotaQuery.error) && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {formatApiErrorMessage(inquiriesQuery.error || quotaQuery.error)}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-lg border border-primary/30 bg-mint/40 p-4 text-sm text-primary">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <h2 className="text-title-lg mb-4">Messages</h2>
          <InquiryList
            inquiries={inquiryCards}
            isLoading={inquiriesQuery.isLoading}
            selectedId={selectedRaw?.inquiry_id}
            onSelect={(item) => {
              setSelectedId(item.id)
              setNotice(null)
            }}
          />
        </div>

        <div className="lg:col-span-2 space-y-6">
          {selectedRaw ? (
            <>
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-title-lg text-on-surface">
                        {selectedRaw.unit_title || selectedRaw.unit_id}
                      </h3>
                      <p className="text-sm text-on-surface-variant">
                        Listed at {formatMoney(selectedRaw.rent_sen)}/month
                      </p>
                    </div>
                    <Badge variant={selectedRaw.status === 'open' ? 'default' : 'secondary'}>
                      {selectedRaw.quote_status
                        ? `Quote ${selectedRaw.quote_status}`
                        : selectedRaw.status}
                    </Badge>
                  </div>

                  <div>
                    <p className="text-sm text-on-surface-variant">From</p>
                    <p className="text-base font-medium text-on-surface">
                      {selectedRaw.student_name || selectedRaw.student_id}
                      {selectedRaw.student_university
                        ? ` · ${selectedRaw.student_university}`
                        : ''}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-on-surface-variant">Intent & Message</p>
                    <p className="text-xs uppercase tracking-wide text-primary font-semibold mt-1">
                      {selectedRaw.intent}
                    </p>
                    <p className="text-base text-on-surface mt-1">
                      {selectedRaw.message || 'No additional message.'}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <h3 className="text-title-lg">Send a Quote</h3>
                {quota && (
                  <QuotaMeter
                    quotes={{ used: quota.credits_used, limit: quota.quote_allowance }}
                    onUpgrade={() => router.push('/agent/billing')}
                  />
                )}
                <Button
                  type="button"
                  onClick={() => setShowQuoteSheet(true)}
                  disabled={
                    Boolean(selectedRaw.quote_id) ||
                    (quota !== undefined && quota.credits_remaining <= 0)
                  }
                  className="w-full min-h-[48px]"
                >
                  {selectedRaw.quote_id
                    ? `Quote already sent (${selectedRaw.quote_status || 'sent'})`
                    : quota
                      ? `Send Quote (${quota.credits_remaining} remaining)`
                      : 'Send Quote'}
                </Button>
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-on-surface-variant">
                Select an inquiry to inspect details and send a formal quote.
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <QuoteSheet
        inquiry={
          selectedRaw
            ? {
                id: selectedRaw.inquiry_id,
                unit_name: selectedRaw.unit_title || selectedRaw.unit_id,
                student_name: selectedRaw.student_name || selectedRaw.student_id,
                default_rent_sen: selectedRaw.rent_sen,
              }
            : undefined
        }
        isOpen={showQuoteSheet}
        onClose={() => setShowQuoteSheet(false)}
        onSubmit={async (data) => {
          await sendQuoteMutation.mutateAsync(data)
        }}
      />
    </div>
  )
}
