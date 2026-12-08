'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatusBadge, type ListingStatus } from '@/components/listing/StatusBadge'
import { api } from '@/lib/api'
import { formatApiErrorMessage, formatUnitDisplayTitle } from '@/lib/agent-helpers'
import { formatStatusLabel } from '@/lib/labels'
import { qk } from '@/lib/queries'
import {
  AdminListingOutSchema,
  AdminListingsPageSchema,
  ListingModerationInSchema,
} from '@/lib/schemas'
import { formatMoney } from '@/lib/utils'

type ModerationFilter = 'all' | 'published' | 'paused' | 'draft' | 'archived'

export default function ListingsModerationPage() {
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<ModerationFilter>('all')
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const listingsQuery = useQuery({
    queryKey: qk.admin.listings(false),
    queryFn: async () =>
      AdminListingsPageSchema.parse(await api<unknown>('/admin/listings?limit=50')),
  })

  const moderateMutation = useMutation({
    mutationFn: async ({
      unitId,
      status,
    }: {
      unitId: string
      status: 'paused' | 'published' | 'archived'
    }) => {
      const payload = ListingModerationInSchema.parse({ status })
      const data = await api<unknown>(`/admin/listings/${unitId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      return AdminListingOutSchema.parse(data)
    },
    onSuccess: (updated) => {
      setActionError(null)
      setNotice(
        `Updated listing "${formatUnitDisplayTitle(updated.title, 'Untitled listing')}" to ${formatStatusLabel(updated.status)}.`
      )
      queryClient.invalidateQueries({ queryKey: ['admin', 'listings'] })
      queryClient.invalidateQueries({ queryKey: ['units'] })
    },
    onError: (err) => {
      setNotice(null)
      setActionError(formatApiErrorMessage(err))
    },
  })

  const all = listingsQuery.data?.data || []
  const count = (status: ListingStatus) => all.filter((item) => item.status === status).length
  const visible = filter === 'all' ? all : all.filter((item) => item.status === filter)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-headline-lg text-on-surface">Listings Moderation</h1>
        <p className="text-on-surface-variant mt-2">
          {all.length} total platform units ({count('published')} published, {count('paused')}{' '}
          paused)
        </p>
      </div>

      {(listingsQuery.error || actionError) && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {actionError || formatApiErrorMessage(listingsQuery.error)}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-lg border border-primary/30 bg-mint/40 p-4 text-sm text-primary">
          {notice}
        </div>
      )}

      <Tabs value={filter} onValueChange={(value) => setFilter(value as ModerationFilter)}>
        <TabsList>
          <TabsTrigger value="all">All ({all.length})</TabsTrigger>
          <TabsTrigger value="published">Published ({count('published')})</TabsTrigger>
          <TabsTrigger value="paused">Paused ({count('paused')})</TabsTrigger>
          <TabsTrigger value="draft">Draft ({count('draft')})</TabsTrigger>
          <TabsTrigger value="archived">Archived ({count('archived')})</TabsTrigger>
        </TabsList>
      </Tabs>

      {listingsQuery.isLoading ? (
        <div className="py-12 text-center text-on-surface-variant">Loading listings...</div>
      ) : visible.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-dashed border-outline text-on-surface-variant">
          No listings in this view.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((listing) => {
            const busy =
              moderateMutation.isPending && moderateMutation.variables?.unitId === listing.id

            return (
              <Card key={listing.id}>
                <CardContent className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1 min-w-[200px]">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-on-surface">
                          {formatUnitDisplayTitle(listing.title, 'Untitled listing')}
                        </h3>
                        <StatusBadge status={listing.status} />
                      </div>
                      <p className="text-sm text-on-surface-variant mt-1">
                        {listing.area} · {formatMoney(listing.rent_sen)}/month
                      </p>
                      <p className="text-xs text-on-surface-variant/70 mt-1 font-mono">
                        Agent: {listing.agent_id}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                      {listing.status === 'rented' ? (
                        <span className="inline-flex items-center rounded-full border border-outline bg-surface-variant px-md py-xs text-label-md text-on-surface-variant">
                          Rented (locked)
                        </span>
                      ) : (
                        <>
                          {listing.status !== 'published' && listing.status !== 'archived' && (
                            <Button
                              size="sm"
                              disabled={busy}
                              onClick={() =>
                                moderateMutation.mutate({ unitId: listing.id, status: 'published' })
                              }
                            >
                              Publish
                            </Button>
                          )}
                          {listing.status === 'published' && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={() =>
                                moderateMutation.mutate({ unitId: listing.id, status: 'paused' })
                              }
                            >
                              Pause
                            </Button>
                          )}
                          {listing.status !== 'archived' && (
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={busy}
                              onClick={() =>
                                moderateMutation.mutate({ unitId: listing.id, status: 'archived' })
                              }
                            >
                              Archive
                            </Button>
                          )}
                        </>
                      )}
                    </div>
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
