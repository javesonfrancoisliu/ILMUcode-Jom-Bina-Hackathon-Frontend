/**
 * InquiryList - Display agent's inquiries
 * P4 component
 */

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatRelativeTime } from '@/lib/utils'

export interface Inquiry {
  id: string
  student_name: string
  unit_name: string
  message: string
  created_at: string
  match_score?: number
  status?: 'new' | 'responded' | 'closed'
}

interface InquiryListProps {
  inquiries?: Inquiry[]
  isLoading?: boolean
  selectedId?: string
  onSelect?: (inquiry: Inquiry) => void
}

export function InquiryList({
  inquiries = [],
  isLoading = false,
  selectedId,
  onSelect,
}: InquiryListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="h-4 w-32 bg-surface-variant rounded" />
                <div className="h-3 w-24 bg-surface-variant rounded" />
                <div className="h-3 w-48 bg-surface-variant rounded" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (inquiries.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-on-surface-variant">No inquiries yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {inquiries.map((inquiry) => (
        <Card
          key={inquiry.id}
          className={`cursor-pointer transition-all hover:shadow-md ${
            selectedId === inquiry.id ? 'ring-2 ring-primary' : ''
          }`}
          onClick={() => onSelect?.(inquiry)}
        >
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-on-surface">
                    {inquiry.student_name}
                  </h3>
                  <p className="text-sm text-on-surface-variant">
                    {inquiry.unit_name}
                  </p>
                </div>
                {inquiry.match_score && (
                  <Badge variant="secondary">
                    {inquiry.match_score}% match
                  </Badge>
                )}
              </div>

              <p className="text-sm text-on-surface-variant line-clamp-2">
                {inquiry.message}
              </p>

              <p className="text-xs text-on-surface-variant/70">
                {formatRelativeTime(inquiry.created_at)}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
