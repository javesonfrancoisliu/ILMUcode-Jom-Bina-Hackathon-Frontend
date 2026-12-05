'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { VerificationTable } from '@/components/admin/VerificationTable'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { api } from '@/lib/api'
import { formatApiErrorMessage } from '@/lib/agent-helpers'
import { qk } from '@/lib/queries'
import {
  AgentVerificationOutSchema,
  AgentVerificationsPageSchema,
  VerificationDecisionInSchema,
} from '@/lib/schemas'

type VerificationFilter = 'pending' | 'verified' | 'all'

export default function VerificationsPage() {
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<VerificationFilter>('pending')
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const verificationsQuery = useQuery({
    queryKey: qk.admin.verifications('all'),
    queryFn: async () =>
      AgentVerificationsPageSchema.parse(
        await api<unknown>('/admin/verifications?limit=50')
      ),
  })

  const decisionMutation = useMutation({
    mutationFn: async ({
      userId,
      approved,
      note,
    }: {
      userId: string
      approved: boolean
      note?: string
    }) => {
      const payload = VerificationDecisionInSchema.parse({
        approved,
        note: note || null,
      })
      const data = await api<unknown>(`/admin/verifications/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      return AgentVerificationOutSchema.parse(data)
    },
    onSuccess: (updated, vars) => {
      setActionError(null)
      setNotice(
        vars.approved
          ? `Approved ${updated.display_name || updated.email}.`
          : `Updated verification for ${updated.display_name || updated.email}.`
      )
      queryClient.invalidateQueries({ queryKey: ['admin', 'verifications'] })
    },
    onError: (err) => {
      setNotice(null)
      setActionError(formatApiErrorMessage(err))
    },
  })

  const all = verificationsQuery.data?.data || []
  const pending = all.filter((item) => !item.verified_at)
  const verified = all.filter((item) => Boolean(item.verified_at))
  const visible =
    filter === 'pending' ? pending : filter === 'verified' ? verified : all

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-headline-lg text-on-surface">Agent Verifications</h1>
        <p className="text-on-surface-variant mt-2">
          {pending.length} pending verification review{pending.length !== 1 ? 's' : ''}
        </p>
      </div>

      {(verificationsQuery.error || actionError) && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {actionError || formatApiErrorMessage(verificationsQuery.error)}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-lg border border-primary/30 bg-mint/40 p-4 text-sm text-primary">
          {notice}
        </div>
      )}

      <Tabs value={filter} onValueChange={(value) => setFilter(value as VerificationFilter)}>
        <TabsList>
          <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="verified">Verified ({verified.length})</TabsTrigger>
          <TabsTrigger value="all">All ({all.length})</TabsTrigger>
        </TabsList>
      </Tabs>

      <VerificationTable
        verifications={visible}
        isLoading={verificationsQuery.isLoading}
        updatingUserId={decisionMutation.isPending ? decisionMutation.variables?.userId : null}
        onDecision={(userId, approved, note) =>
          decisionMutation.mutate({ userId, approved, note })
        }
      />
    </div>
  )
}
