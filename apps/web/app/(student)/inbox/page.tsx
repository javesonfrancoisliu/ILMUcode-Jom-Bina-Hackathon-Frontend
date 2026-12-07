'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Clock,
  FileText,
  Inbox,
  MapPin,
  RefreshCw,
  Send,
} from 'lucide-react'
import { RoleGate } from '@/components/auth/RoleGate'
import { Badge, type BadgeProps } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { formatApiErrorMessage } from '@/lib/agent-helpers'
import { api } from '@/lib/api'
import { formatAmenityLabel, formatStatusLabel } from '@/lib/labels'
import { qk } from '@/lib/queries'
import {
  InquiryMessageCreateSchema,
  InquiryMessageOutSchema,
  StudentInquiriesPageSchema,
  type StudentInquiryItem,
  type StudentQuoteOut,
} from '@/lib/schemas'
import { formatMoney, formatRelativeTime } from '@/lib/utils'

function getInquiryStatusVariant(status: StudentInquiryItem['status']): BadgeProps['variant'] {
  if (status === 'quoted') {
    return 'success'
  }
  if (status === 'open') {
    return 'secondary'
  }
  return 'outline'
}

function getQuoteStatusVariant(status: StudentQuoteOut['status']): BadgeProps['variant'] {
  if (status === 'accepted') {
    return 'success'
  }
  if (status === 'sent') {
    return 'default'
  }
  if (status === 'declined' || status === 'expired') {
    return 'warning'
  }
  return 'outline'
}

function formatExpiryDate(value: string): string {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return value
  }
  return parsed.toLocaleDateString('en-MY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function StudentInboxContent() {
  const queryClient = useQueryClient()
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
  const [replyErrors, setReplyErrors] = useState<Record<string, string | null>>({})

  const inquiriesQuery = useQuery({
    queryKey: qk.student.inquiries(),
    queryFn: async () =>
      StudentInquiriesPageSchema.parse(await api<unknown>('/inquiries')),
  })

  const replyMutation = useMutation({
    mutationFn: async ({ inquiryId, body }: { inquiryId: string; body: string }) => {
      const validated = InquiryMessageCreateSchema.parse({ body })
      const data = await api<unknown>(`/inquiries/${encodeURIComponent(inquiryId)}/messages`, {
        method: 'POST',
        body: JSON.stringify(validated),
      })
      return InquiryMessageOutSchema.parse(data)
    },
    onMutate: ({ inquiryId }) => {
      setReplyErrors((prev) => ({ ...prev, [inquiryId]: null }))
    },
    onSuccess: (_reply, vars) => {
      setReplyDrafts((prev) => ({ ...prev, [vars.inquiryId]: '' }))
      void queryClient.invalidateQueries({ queryKey: qk.student.inquiries() })
    },
    onError: (err, vars) => {
      setReplyErrors((prev) => ({
        ...prev,
        [vars.inquiryId]: formatApiErrorMessage(err),
      }))
    },
  })

  const inquiries = inquiriesQuery.data?.data ?? []

  return (
    <div className="space-y-2xl">
      <div className="flex flex-wrap items-end justify-between gap-md pb-md border-b border-outline">
        <div>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
            Your <em className="italic text-brand-red">inquiries</em>
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Track messages sent to agents and review itemized quotes in one place.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-sm">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void inquiriesQuery.refetch()}
            disabled={inquiriesQuery.isFetching}
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
          <Link
            href="/discover"
            className="inline-flex items-center justify-center h-9 px-md rounded-md bg-mint text-on-mint border border-outline text-label-md hover:bg-mint-hover transition-colors"
          >
            Browse rooms
          </Link>
        </div>
      </div>

      {inquiriesQuery.isPending && (
        <div aria-busy="true" aria-live="polite" className="space-y-lg">
          <div className="h-44 rounded-xl bg-surface-elevated border border-outline animate-pulse" />
          <div className="h-44 rounded-xl bg-surface-elevated border border-outline animate-pulse" />
        </div>
      )}

      {inquiriesQuery.error && (
        <div
          role="alert"
          className="bg-error-container border border-error/30 rounded-xl p-xl flex flex-col sm:flex-row sm:items-center justify-between gap-md text-on-error-container"
        >
          <div className="flex items-start gap-md">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-xs">
              <p className="text-title-md">Unable to load inquiries</p>
              <p className="text-body-sm">{formatApiErrorMessage(inquiriesQuery.error)}</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => void inquiriesQuery.refetch()}>
            Retry
          </Button>
        </div>
      )}

      {!inquiriesQuery.isPending && !inquiriesQuery.error && inquiries.length === 0 && (
        <Card>
          <CardContent className="p-3xl text-center space-y-lg max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-mint text-primary mx-auto flex items-center justify-center">
              <Inbox className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-xs">
              <h2 className="font-display text-headline-lg text-on-surface">
                No inquiries sent yet
              </h2>
              <p className="text-body-md text-on-surface-variant">
                Explore verified rooms and ask an agent for a viewing or itemized move-in quote.
              </p>
            </div>
            <Link
              href="/discover"
              className="inline-flex items-center justify-center min-h-[44px] px-xl rounded-lg bg-primary text-on-primary text-label-lg hover:opacity-90 transition-opacity"
            >
              Discover rooms
            </Link>
          </CardContent>
        </Card>
      )}

      {!inquiriesQuery.isPending && !inquiriesQuery.error && inquiries.length > 0 && (
        <div className="space-y-xl">
          {inquiries.map((item) => {
            const quote = item.quote
            return (
              <Card key={item.inquiry_id} className="overflow-hidden">
                <CardContent className="p-2xl space-y-xl">
                  <div className="flex flex-wrap items-start justify-between gap-md">
                    <div className="space-y-xs">
                      <Link
                        href={`/units/${encodeURIComponent(item.unit_id)}`}
                        className="group inline-flex items-center gap-xs text-title-lg text-on-surface hover:text-primary transition-colors"
                      >
                        <span>{item.unit_title || 'Student Room'}</span>
                        <ArrowUpRight className="w-4 h-4 text-on-surface-variant group-hover:text-primary transition-colors" />
                      </Link>
                      <div className="flex flex-wrap items-center gap-md text-body-sm text-on-surface-variant">
                        {item.unit_area && (
                          <Link
                            href={`/units/${encodeURIComponent(item.unit_id)}`}
                            className="inline-flex items-center gap-xs hover:text-on-surface transition-colors"
                          >
                            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{item.unit_area}</span>
                          </Link>
                        )}
                        <span className="tabular-nums">
                          Listed at {formatMoney(item.unit_rent_sen)}/mo
                        </span>
                        <span>Agent: {item.agent_name || 'RentAja Agent'}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-sm">
                      <Badge variant={getInquiryStatusVariant(item.status)}>
                        {formatStatusLabel(item.status)}
                      </Badge>
                      <span className="text-label-sm text-on-surface-variant">
                        {formatRelativeTime(item.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg bg-surface border border-outline p-lg space-y-xs">
                    <p className="text-label-sm uppercase tracking-wide text-on-surface-variant">
                      {formatStatusLabel(item.intent)} inquiry
                    </p>
                    <p className="text-body-md text-on-surface">
                      {item.message || 'No message provided.'}
                    </p>
                  </div>

                  {quote ? (
                    <section
                      aria-label="Received quote"
                      className="rounded-xl bg-mint/25 border border-outline p-xl space-y-lg"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-sm">
                        <div className="flex items-center gap-sm">
                          <FileText className="w-4 h-4 text-primary" aria-hidden="true" />
                          <h2 className="text-title-md text-on-surface">Received quote</h2>
                        </div>
                        <Badge variant={getQuoteStatusVariant(quote.status)}>
                          {formatStatusLabel(quote.status)}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
                        <div className="rounded-lg bg-surface-elevated border border-outline p-md">
                          <p className="text-label-sm text-on-surface-variant">Quoted rent</p>
                          <p className="text-title-md text-primary tabular-nums mt-xs">
                            {formatMoney(quote.rent_sen)}/mo
                          </p>
                        </div>
                        <div className="rounded-lg bg-surface-elevated border border-outline p-md">
                          <p className="text-label-sm text-on-surface-variant">Deposit</p>
                          <p className="text-title-md text-on-surface tabular-nums mt-xs">
                            {formatMoney(quote.deposit_sen)}
                          </p>
                        </div>
                        <div className="rounded-lg bg-surface-elevated border border-outline p-md">
                          <p className="text-label-sm text-on-surface-variant">Move-in date</p>
                          <p className="text-title-md text-on-surface flex items-center gap-xs mt-xs tabular-nums">
                            <Calendar className="w-4 h-4 text-primary" aria-hidden="true" />
                            <span>{quote.move_in || 'Flexible'}</span>
                          </p>
                        </div>
                        <div className="rounded-lg bg-surface-elevated border border-outline p-md">
                          <p className="text-label-sm text-on-surface-variant">Valid until</p>
                          <p className="text-title-md text-on-surface flex items-center gap-xs mt-xs tabular-nums">
                            <Clock className="w-4 h-4 text-primary" aria-hidden="true" />
                            <span>{formatExpiryDate(quote.expires_at)}</span>
                          </p>
                        </div>
                      </div>

                      {quote.includes.length > 0 && (
                        <div className="space-y-xs">
                          <p className="text-label-sm text-on-surface-variant">Included in quote</p>
                          <div className="flex flex-wrap gap-xs">
                            {quote.includes.map((entry) => (
                              <span
                                key={entry}
                                className="px-md py-xs rounded-full bg-surface-elevated border border-outline text-label-md text-on-surface"
                              >
                                {formatAmenityLabel(entry)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {quote.note && (
                        <div className="pt-sm border-t border-outline-variant">
                          <p className="text-label-sm text-on-surface-variant">Agent note</p>
                          <p className="text-body-md text-on-surface mt-xs">{quote.note}</p>
                        </div>
                      )}
                    </section>
                  ) : (
                    <p className="text-body-sm text-on-surface-variant">
                      Waiting for agent quote response.
                    </p>
                  )}

                  <div className="pt-md border-t border-outline-variant space-y-md">
                    <p className="text-label-md text-on-surface">Replies</p>
                    {item.messages.length === 0 ? (
                      <p className="text-body-sm text-on-surface-variant">
                        No replies yet.
                      </p>
                    ) : (
                      <ul className="space-y-sm">
                        {item.messages.map((msg) => (
                          <li
                            key={msg.message_id}
                            className={`rounded-lg border p-md text-body-sm ${
                              msg.sender_role === 'agent'
                                ? 'bg-mint/25 border-outline'
                                : 'bg-surface border-outline-variant'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-sm text-label-sm text-on-surface-variant">
                              <span className="font-medium text-on-surface">
                                {msg.sender_role === 'student' ? 'You' : msg.sender_name}
                              </span>
                              <span>{formatRelativeTime(msg.created_at)}</span>
                            </div>
                            <p className="text-on-surface mt-xs whitespace-pre-wrap">{msg.body}</p>
                          </li>
                        ))}
                      </ul>
                    )}

                    {item.status !== 'closed' && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault()
                          replyMutation.mutate({
                            inquiryId: item.inquiry_id,
                            body: replyDrafts[item.inquiry_id] || '',
                          })
                        }}
                        className="space-y-xs"
                      >
                        <Textarea
                          rows={2}
                          maxLength={1000}
                          disabled={
                            replyMutation.isPending &&
                            replyMutation.variables?.inquiryId === item.inquiry_id
                          }
                          value={replyDrafts[item.inquiry_id] || ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [item.inquiry_id]: e.target.value,
                            }))
                          }
                          placeholder="Reply to agent..."
                        />
                        {replyErrors[item.inquiry_id] && (
                          <p role="alert" className="text-body-sm text-error">
                            {replyErrors[item.inquiry_id]}
                          </p>
                        )}
                        <div className="flex justify-end">
                          <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            isLoading={
                              replyMutation.isPending &&
                              replyMutation.variables?.inquiryId === item.inquiry_id
                            }
                            disabled={!(replyDrafts[item.inquiry_id] || '').trim()}
                          >
                            <Send className="w-3.5 h-3.5 mr-xs" aria-hidden="true" />
                            Send reply
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function StudentInboxPage() {
  return (
    <RoleGate allowedRole="student">
      <StudentInboxContent />
    </RoleGate>
  )
}
