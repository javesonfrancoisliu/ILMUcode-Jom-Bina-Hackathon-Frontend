/**
 * ContactInbox - Display agent's contact requests
 * P4 component
 */

import { Card, CardContent } from '@/components/ui/card'
import { Phone, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatRelativeTime } from '@/lib/utils'

interface ContactRequest {
  id: string
  student_name: string
  university: string
  unit: string
  status: 'new' | 'contacted' | 'closed'
  created_at: string
  phone?: string
}

interface ContactInboxProps {
  requests?: ContactRequest[]
  isLoading?: boolean
  onMarkContacted?: (id: string) => void
}

export function ContactInbox({
  requests = [],
  isLoading = false,
  onMarkContacted,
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
      <div className="text-center py-12">
        <p className="text-on-surface-variant">No contact requests yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {requests.map((request) => (
        <Card key={request.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              {/* Status indicator */}
              <div
                className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ${
                  request.status === 'new'
                    ? 'bg-primary'
                    : 'bg-mint'
                }`}
              />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-on-surface">
                  {request.student_name}
                </h3>
                <p className="text-sm text-on-surface-variant">
                  {request.university}
                </p>
                <p className="text-sm text-on-surface-variant/70">
                  {request.unit}
                </p>
                <p className="text-xs text-on-surface-variant/70 mt-1">
                  {formatRelativeTime(request.created_at)}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-2 flex-shrink-0">
                {request.phone && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.location.href = `tel:${request.phone}`}
                      title="Call"
                    >
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const phone = request.phone!.replace(/\D/g, '')
                        window.location.href = `https://wa.me/${phone}`
                      }}
                      title="WhatsApp"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  </>
                )}
                {request.status === 'new' && (
                  <Button
                    size="sm"
                    onClick={() => onMarkContacted?.(request.id)}
                  >
                    Mark Contacted
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
