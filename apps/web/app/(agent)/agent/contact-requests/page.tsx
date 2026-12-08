'use client'

import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ContactInbox, type ContactInboxItem } from '@/components/contact/ContactInbox'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { api } from '@/lib/api'
import {
  AGENT_LIST_LIMIT,
  formatApiErrorMessage,
  formatStudentDisplayLabel,
  formatUnitDisplayTitle,
} from '@/lib/agent-helpers'
import { qk } from '@/lib/queries'
import {
  ContactRequestsPageSchema,
  ContactStatusOutSchema,
  ContactStatusUpdateSchema,
} from '@/lib/schemas'

type ContactFilter = 'all' | 'new' | 'contacted' | 'closed'

export default function ContactRequestsPage() {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<ContactFilter>('all')
  const [actionError, setActionError] = useState<string | null>(null)

  const contactsQuery = useQuery({
    queryKey: qk.agent.contactRequests('all'),
    queryFn: async () =>
      ContactRequestsPageSchema.parse(
        await api<unknown>(`/agent/contact-requests?limit=${AGENT_LIST_LIMIT}`)
      ),
  })

  const statusMutation = useMutation({
    mutationFn: async ({
      requestId,
      nextStatus,
    }: {
      requestId: string
      nextStatus: 'contacted' | 'closed'
    }) => {
      const payload = ContactStatusUpdateSchema.parse({ status: nextStatus })
      const data = await api<unknown>(`/agent/contact-requests/${requestId}/status`, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      return ContactStatusOutSchema.parse(data)
    },
    onSuccess: () => {
      setActionError(null)
      queryClient.invalidateQueries({ queryKey: ['agent', 'contacts'] })
    },
    onError: (err) => {
      setActionError(formatApiErrorMessage(err))
    },
  })

  const items: ContactInboxItem[] = useMemo(
    () =>
      (contactsQuery.data?.data || []).map((req) => ({
        id: req.request_id,
        student_name: formatStudentDisplayLabel(req.student_name, 'Student'),
        university: req.student_university || 'University not specified',
        unit: formatUnitDisplayTitle(req.unit_title),
        rent_sen: req.rent_sen,
        status: req.status,
        created_at: req.created_at,
        share_phone: req.share_phone,
        phone: req.student_phone,
      })),
    [contactsQuery.data]
  )

  const filteredRequests =
    status === 'all' ? items : items.filter((item) => item.status === status)

  const newCount = items.filter((item) => item.status === 'new').length
  const contactedCount = items.filter((item) => item.status === 'contacted').length
  const closedCount = items.filter((item) => item.status === 'closed').length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-headline-lg text-on-surface">Contact Requests</h1>
        <p className="text-on-surface-variant mt-1">
          {newCount > 0
            ? `${newCount} new request${newCount !== 1 ? 's' : ''} awaiting follow-up`
            : 'Students who requested your direct contact card'}
        </p>
      </div>

      {(contactsQuery.error || actionError) && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {actionError || formatApiErrorMessage(contactsQuery.error)}
        </div>
      )}

      <Tabs value={status} onValueChange={(value) => setStatus(value as ContactFilter)}>
        <TabsList>
          <TabsTrigger value="all">All ({items.length})</TabsTrigger>
          <TabsTrigger value="new">New ({newCount})</TabsTrigger>
          <TabsTrigger value="contacted">Contacted ({contactedCount})</TabsTrigger>
          <TabsTrigger value="closed">Closed ({closedCount})</TabsTrigger>
        </TabsList>
      </Tabs>

      <ContactInbox
        requests={filteredRequests}
        isLoading={contactsQuery.isLoading}
        updatingId={statusMutation.isPending ? statusMutation.variables?.requestId : null}
        onMarkContacted={(requestId) =>
          statusMutation.mutate({ requestId, nextStatus: 'contacted' })
        }
        onMarkClosed={(requestId) =>
          statusMutation.mutate({ requestId, nextStatus: 'closed' })
        }
      />
    </div>
  )
}
