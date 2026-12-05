'use client'

import { CheckCircle2, MessageCircle, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { safePhoneHref, safeWhatsappHref } from '@/lib/agent-helpers'
import { formatMoney, formatRelativeTime } from '@/lib/utils'

export interface ContactInboxItem {
  id: string
  student_name: string
  university: string
  unit: string
  rent_sen: number
  status: 'new' | 'contacted' | 'closed'
  created_at: string
  share_phone: boolean
  phone?: string | null
}

interface ContactInboxProps {
  requests?: ContactInboxItem[]
  isLoading?: boolean
  updatingId?: string | null
  onMarkContacted?: (id: string) => void
  onMarkClosed?: (id: string) => void
}

export function ContactInbox({
  requests = [],
  isLoading = false,
  updatingId = null,
  onMarkContacted,
  onMarkClosed,
}: ContactInboxProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="h-4 w-32 bg-surface-variant rounded" />
                <div className="h-3 w-24 bg-surface-variant rounded" />
                <div className="h-3 w-20 bg-surface-variant rounded" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-12 rounded-xl border border-dashed border-outline">
        <p className="text-on-surface-variant">No contact requests in this view</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {requests.map((request) => {
        const telHref = safePhoneHref(request.phone)
        const waHref = safeWhatsappHref(request.phone)
        const isBusy = updatingId === request.id

        return (
          <Card key={request.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex flex-wrap items-start gap-4">
                <div
                  className={`w-3 h-3 rounded-full flex-shrink-0 mt-1.5 ${
                    request.status === 'new'
                      ? 'bg-primary'
                      : request.status === 'contacted'
                        ? 'bg-mint'
                        : 'bg-outline'
                  }`}
                />

                <div className="flex-1 min-w-[200px]">
                  <h3 className="font-semibold text-on-surface">{request.student_name}</h3>
                  <p className="text-sm text-on-surface-variant">{request.university}</p>
                  <p className="text-sm text-on-surface-variant/80">
                    {request.unit} · {formatMoney(request.rent_sen)}
                  </p>
                  <p className="text-xs text-on-surface-variant/70 mt-1">
                    {formatRelativeTime(request.created_at)}
                    {!request.share_phone && ' · Student kept phone private'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 flex-shrink-0">
                  {telHref && (
                    <a
                      href={telHref}
                      title="Call student"
                      aria-label={`Call ${request.student_name}`}
                      className="inline-flex items-center justify-center rounded-lg border border-outline bg-surface px-3 h-9 text-sm font-medium text-on-surface hover:bg-surface-variant transition-colors"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="WhatsApp student"
                      aria-label={`WhatsApp ${request.student_name}`}
                      className="inline-flex items-center justify-center rounded-lg border border-outline bg-surface px-3 h-9 text-sm font-medium text-on-surface hover:bg-surface-variant transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  {request.status === 'new' && onMarkContacted && (
                    <Button
                      size="sm"
                      disabled={isBusy}
                      isLoading={isBusy}
                      onClick={() => onMarkContacted(request.id)}
                    >
                      Mark Contacted
                    </Button>
                  )}
                  {request.status !== 'closed' && onMarkClosed && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => onMarkClosed(request.id)}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" aria-hidden="true" />
                      Close
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
