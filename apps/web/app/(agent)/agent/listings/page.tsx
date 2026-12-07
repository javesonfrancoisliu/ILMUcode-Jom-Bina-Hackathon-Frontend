'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ListingsTable, type AgentListingRow } from '@/components/listing/ListingsTable'
import { PhotoUploader } from '@/components/listing/PhotoUploader'
import { QuotaMeter } from '@/components/listing/QuotaMeter'
import type { ListingStatus } from '@/components/listing/StatusBadge'
import { api } from '@/lib/api'
import { AGENT_LIST_LIMIT, formatApiErrorMessage, isListingLimitError } from '@/lib/agent-helpers'
import { getNextPhotoPosition } from '@/lib/listing-wizard'
import { qk } from '@/lib/queries'
import {
  AgentDashboardOutSchema,
  AgentInquiriesPageSchema,
  AgentUnitsPageSchema,
  GENDER_POLICY_LABELS,
  type GenderPolicy,
  PG_INT4_MAX,
  PhotoCreateSchema,
  PhotoOutSchema,
  PublishUnitOutSchema,
  UnitOutSchema,
  UnitUpdateSchema,
  type AgentUnitOut,
} from '@/lib/schemas'
import { parseMoney, parseStrictInt } from '@/lib/utils'

const TABS: { value: ListingStatus; label: string }[] = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'paused', label: 'Paused' },
  { value: 'rented', label: 'Rented' },
  { value: 'archived', label: 'Archived' },
]

export default function ListingsPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<'all' | ListingStatus>('all')
  const [notice, setNotice] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [editError, setEditError] = useState<string | null>(null)
  const [quotaModalOpen, setQuotaModalOpen] = useState(false)
  const [editingUnit, setEditingUnit] = useState<AgentUnitOut | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editRentRm, setEditRentRm] = useState('')
  const [editDepositMonths, setEditDepositMonths] = useState('2')
  const [editAvailableFrom, setEditAvailableFrom] = useState('')
  const [editMinLeaseMonths, setEditMinLeaseMonths] = useState('12')
  const [editGenderPolicy, setEditGenderPolicy] = useState<GenderPolicy>('any')
  const [editRoomType, setEditRoomType] = useState('')
  const [editPhotos, setEditPhotos] = useState<string[]>([])

  const unitsQuery = useQuery({
    queryKey: qk.agent.units({ limit: AGENT_LIST_LIMIT }),
    queryFn: async () => {
      const data = await api<unknown>(`/agent/units?limit=${AGENT_LIST_LIMIT}`)
      return AgentUnitsPageSchema.parse(data)
    },
  })

  const dashboardQuery = useQuery({
    queryKey: qk.agent.dashboard(),
    queryFn: async () => {
      const data = await api<unknown>('/agent/dashboard')
      return AgentDashboardOutSchema.parse(data)
    },
  })

  const inquiriesQuery = useQuery({
    queryKey: qk.agent.inquiries(),
    queryFn: async () => {
      const data = await api<unknown>(`/agent/inquiries?limit=${AGENT_LIST_LIMIT}`)
      return AgentInquiriesPageSchema.parse(data)
    },
  })

  const inquiriesByUnit = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of inquiriesQuery.data?.data || []) {
      counts.set(item.unit_id, (counts.get(item.unit_id) || 0) + 1)
    }
    return counts
  }, [inquiriesQuery.data])

  const allUnits = useMemo(() => unitsQuery.data?.data ?? [], [unitsQuery.data])

  const rows: AgentListingRow[] = useMemo(
    () =>
      allUnits.map((unit) => ({
        id: unit.id,
        name: unit.title || unit.public_address || unit.area,
        area: unit.area,
        rent_sen: unit.rent_sen,
        status: unit.status,
        photos_count: unit.photos.length,
        inquiries_count: inquiriesByUnit.get(unit.id) || 0,
      })),
    [allUnits, inquiriesByUnit]
  )

  const count = (status: ListingStatus) => rows.filter((row) => row.status === status).length
  const visible =
    tab === 'all'
      ? rows.filter((row) => row.status !== 'archived')
      : rows.filter((row) => row.status === tab)
  const visibleTabs = TABS.filter((item) => count(item.value) > 0 || item.value === tab)

  const publishMutation = useMutation({
    mutationFn: async (unitId: string) => {
      const data = await api<unknown>(`/units/${unitId}/publish`, {
        method: 'POST',
      })
      return PublishUnitOutSchema.parse(data)
    },
    onSuccess: (result) => {
      setActionError(null)
      setNotice(
        `Listing published (${result.used} / ${result.limit} active plan slots used).`
      )
      queryClient.invalidateQueries({ queryKey: ['agent', 'units'] })
      queryClient.invalidateQueries({ queryKey: qk.agent.dashboard() })
      queryClient.invalidateQueries({ queryKey: qk.agent.billing() })
      queryClient.invalidateQueries({ queryKey: ['units'] })
    },
    onError: (err) => {
      setNotice(null)
      if (isListingLimitError(err)) {
        setQuotaModalOpen(true)
        return
      }
      setActionError(formatApiErrorMessage(err))
    },
  })

  const openEditDialog = (unitId: string) => {
    const found = allUnits.find((item) => item.id === unitId)
    if (!found) return
    setActionError(null)
    setEditError(null)
    setEditingUnit(found)
    setEditTitle(found.title || '')
    setEditRentRm(String(Math.round(found.rent_sen / 100)))
    setEditDepositMonths(String(found.deposit_months))
    setEditAvailableFrom(found.available_from)
    setEditMinLeaseMonths(String(found.min_lease_months))
    setEditGenderPolicy(found.gender_policy)
    setEditRoomType(found.room_type || '')
    setEditPhotos(found.photos.map((photo) => photo.url))
  }

  const updateMutation = useMutation({
    onMutate: () => {
      setEditError(null)
    },
    mutationFn: async () => {
      if (!editingUnit) {
        throw new Error('No unit selected.')
      }
      const rentSen = parseMoney(editRentRm)
      if (!Number.isFinite(rentSen) || rentSen <= 0 || rentSen > PG_INT4_MAX) {
        throw new Error('Enter a valid monthly rent above RM 0.')
      }
      const parsedDeposit = parseStrictInt(editDepositMonths)
      if (parsedDeposit === null || parsedDeposit < 0) {
        throw new Error('Deposit must be 0 or a whole number of months.')
      }
      const parsedLease = parseStrictInt(editMinLeaseMonths)
      if (parsedLease === null || parsedLease < 1) {
        throw new Error('Minimum lease must be a whole number of at least 1 month.')
      }
      const patch = UnitUpdateSchema.parse({
        title: editTitle,
        rent_sen: rentSen,
        deposit_months: parsedDeposit,
        available_from: editAvailableFrom,
        min_lease_months: parsedLease,
        gender_policy: editGenderPolicy,
        room_type: editRoomType || null,
      })
      const updated = await api<unknown>(`/units/${editingUnit.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      })
      const parsedUnit = UnitOutSchema.parse(updated)

      const existingUrls = new Set(editingUnit.photos.map((photo) => photo.url))
      const newPhotos = editPhotos.filter((url) => !existingUrls.has(url))
      let nextPosition = getNextPhotoPosition(editingUnit.photos)
      for (const url of newPhotos) {
        const photoPayload = PhotoCreateSchema.parse({ url, position: nextPosition })
        const savedPhoto = PhotoOutSchema.parse(
          await api<unknown>(`/units/${editingUnit.id}/photos`, {
            method: 'POST',
            body: JSON.stringify(photoPayload),
          })
        )
        parsedUnit.photos.push(savedPhoto)
        setEditingUnit((prev) =>
          prev
            ? {
                ...prev,
                photos: [...prev.photos, savedPhoto],
              }
            : prev
        )
        nextPosition += 1
      }
    },
    onSuccess: () => {
      setEditError(null)
      setNotice('Unit details saved.')
      setEditingUnit(null)
      queryClient.invalidateQueries({ queryKey: ['agent', 'units'] })
      queryClient.invalidateQueries({ queryKey: ['units'] })
    },
    onError: (err) => {
      queryClient.invalidateQueries({ queryKey: ['agent', 'units'] })
      setEditError(formatApiErrorMessage(err))
    },
  })

  return (
    <div className="space-y-2xl">
      <div className="flex flex-wrap items-center justify-between gap-lg">
        <div>
          <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-surface">
            Your Listings
          </h1>
          <p className="text-body-md text-on-surface-variant mt-xs">
            {count('published')} live · {rows.length - count('archived')} total
          </p>
        </div>
        <Link href="/agent/listings/new">
          <Button>+ New Listing</Button>
        </Link>
      </div>

      {dashboardQuery.data && (
        <QuotaMeter
          listings={{
            used: dashboardQuery.data.published_count,
            limit: dashboardQuery.data.listing_limit,
          }}
          onUpgrade={() => router.push('/agent/billing')}
        />
      )}

      {(unitsQuery.error || dashboardQuery.error || inquiriesQuery.error) && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {formatApiErrorMessage(unitsQuery.error || dashboardQuery.error || inquiriesQuery.error)}
        </div>
      )}

      {actionError && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {actionError}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-lg border border-primary/30 bg-mint/40 px-4 py-3 text-sm text-primary">
          {notice}
        </div>
      )}

      <Tabs value={tab} onValueChange={(value) => setTab(value as 'all' | ListingStatus)}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="all">All ({rows.length - count('archived')})</TabsTrigger>
          {visibleTabs.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label} ({count(item.value)})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <ListingsTable
        listings={visible}
        isLoading={unitsQuery.isLoading}
        publishingId={publishMutation.isPending ? publishMutation.variables : null}
        onPublish={(id) => publishMutation.mutate(id)}
        onEdit={openEditDialog}
      />

      <Dialog open={quotaModalOpen} onOpenChange={setQuotaModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" aria-hidden="true" />
              Listing Limit Reached
            </DialogTitle>
            <DialogDescription>
              Your Free plan allows {dashboardQuery.data?.listing_limit ?? 5} active listings.
              Upgrade your plan to publish additional rooms.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQuotaModalOpen(false)}>
              Close
            </Button>
            <Link href="/agent/billing">
              <Button>View Plans & Billing</Button>
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editingUnit !== null} onOpenChange={(open) => !open && setEditingUnit(null)}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Listing Details</DialogTitle>
            <DialogDescription>
              Update pricing, terms, or append photos before publishing.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title">Unit Title</Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-rent">Monthly Rent (RM)</Label>
                <Input
                  id="edit-rent"
                  type="number"
                  min={1}
                  value={editRentRm}
                  onChange={(e) => setEditRentRm(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="edit-deposit">Deposit (months)</Label>
                <Input
                  id="edit-deposit"
                  type="number"
                  min={0}
                  value={editDepositMonths}
                  onChange={(e) => setEditDepositMonths(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-available">Available From</Label>
                <Input
                  id="edit-available"
                  type="date"
                  value={editAvailableFrom}
                  onChange={(e) => setEditAvailableFrom(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="edit-lease">Min Lease (months)</Label>
                <Input
                  id="edit-lease"
                  type="number"
                  min={1}
                  value={editMinLeaseMonths}
                  onChange={(e) => setEditMinLeaseMonths(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-gender">Gender Policy</Label>
                <Select
                  id="edit-gender"
                  value={editGenderPolicy}
                  onChange={(e) => setEditGenderPolicy(e.target.value as GenderPolicy)}
                  className="mt-1"
                >
                  {(Object.entries(GENDER_POLICY_LABELS) as [GenderPolicy, string][]).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    )
                  )}
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-room-type">Room Type</Label>
                <Input
                  id="edit-room-type"
                  value={editRoomType}
                  onChange={(e) => setEditRoomType(e.target.value)}
                  placeholder="master / middle / single"
                  className="mt-1"
                />
              </div>
            </div>
            {editError && (
              <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-sm text-error">
                {editError}
              </div>
            )}
            <PhotoUploader
              photos={editPhotos}
              lockedCount={editingUnit?.photos.length ?? 0}
              onChange={(next) => {
                if (editingUnit && next.length < editingUnit.photos.length) {
                  return
                }
                setEditPhotos(next)
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingUnit(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => updateMutation.mutate()}
              disabled={updateMutation.isPending}
              isLoading={updateMutation.isPending}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
