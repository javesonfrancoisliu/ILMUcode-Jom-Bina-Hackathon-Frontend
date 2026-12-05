'use client'

import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card } from '@/components/ui/card'
import { VerificationTable } from '@/components/admin/VerificationTable'
import { api } from '@/lib/api'
import { formatApiErrorMessage } from '@/lib/agent-helpers'
import { qk } from '@/lib/queries'
import {
  AdminListingsPageSchema,
  AgentVerificationOutSchema,
  AgentVerificationsPageSchema,
  VerificationDecisionInSchema,
} from '@/lib/schemas'

export default function AdminDashboard() {
  const queryClient = useQueryClient()

  const verificationsQuery = useQuery({
    queryKey: qk.admin.verifications('all'),
    queryFn: async () =>
      AgentVerificationsPageSchema.parse(await api<unknown>('/admin/verifications?limit=50')),
  })

  const listingsQuery = useQuery({
    queryKey: qk.admin.listings(false),
    queryFn: async () =>
      AdminListingsPageSchema.parse(await api<unknown>('/admin/listings?limit=50')),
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'verifications'] })
    },
  })

  const verifications = verificationsQuery.data?.data || []
  const pendingVerifications = verifications.filter((item) => !item.verified_at)
  const verifiedAgents = verifications.filter((item) => Boolean(item.verified_at))
  const totalListings = listingsQuery.data?.data.length ?? 0

  const firstError =
    verificationsQuery.error || listingsQuery.error || decisionMutation.error

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-on-surface">Admin Dashboard</h1>
          <p className="text-on-surface-variant mt-1">
            Moderation and agent REN verification overview
          </p>
        </div>
      </div>

      {firstError && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {formatApiErrorMessage(firstError)}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <p className="text-sm text-on-surface-variant">Pending Verifications</p>
          <p className="text-3xl font-bold mt-2 tabular-nums">
            {verificationsQuery.isLoading ? '...' : pendingVerifications.length}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-on-surface-variant">Verified Agents</p>
          <p className="text-3xl font-bold mt-2 tabular-nums">
            {verificationsQuery.isLoading ? '...' : verifiedAgents.length}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-on-surface-variant">Total Listings</p>
          <p className="text-3xl font-bold mt-2 tabular-nums">
            {listingsQuery.isLoading ? '...' : totalListings}
          </p>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-on-surface">Pending Verifications</h2>
          <Link href="/admin/verifications" className="text-primary text-sm font-medium hover:underline">
            View all →
          </Link>
        </div>
        <VerificationTable
          verifications={pendingVerifications.slice(0, 5)}
          isLoading={verificationsQuery.isLoading}
          updatingUserId={decisionMutation.isPending ? decisionMutation.variables?.userId : null}
          onDecision={(userId, approved, note) =>
            decisionMutation.mutate({ userId, approved, note })
          }
        />
      </Card>
    </div>
  )
}
