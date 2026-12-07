'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { PhotoUploader } from '@/components/listing/PhotoUploader'
import { api } from '@/lib/api'
import { formatApiErrorMessage, isListingLimitError } from '@/lib/agent-helpers'
import { qk } from '@/lib/queries'
import {
  AgentDashboardOutSchema,
  GENDER_POLICY_LABELS,
  type GenderPolicy,
  PhotoCreateSchema,
  PropertyCreateSchema,
  PropertyOutSchema,
  PublishUnitOutSchema,
  UnitCreateSchema,
  UnitOutSchema,
} from '@/lib/schemas'
import { parseMoney } from '@/lib/utils'

const AMENITY_OPTIONS = [
  'wifi',
  'aircon',
  'washing_machine',
  'cooking',
  'parking',
  'security',
  'furnished',
]

export default function NewListingPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [quotaModalOpen, setQuotaModalOpen] = useState(false)
  const [createdPropertyId, setCreatedPropertyId] = useState<string | null>(null)
  const [createdUnitId, setCreatedUnitId] = useState<string | null>(null)
  const [uploadedPhotoUrls, setUploadedPhotoUrls] = useState<string[]>([])

  const [formData, setFormData] = useState({
    area: 'Bandar Sunway',
    public_address: '',
    address_private: '',
    lat: '3.067',
    lng: '101.603',
    title: '',
    rent_rm: '750',
    deposit_months: '2',
    available_from: new Date().toISOString().split('T')[0],
    min_lease_months: '12',
    gender_policy: 'any' as GenderPolicy,
    room_type: 'middle',
    amenities: ['wifi', 'aircon'] as string[],
    photos: [] as string[],
  })

  const dashboardQuery = useQuery({
    queryKey: qk.agent.dashboard(),
    queryFn: async () => {
      const data = await api<unknown>('/agent/dashboard')
      return AgentDashboardOutSchema.parse(data)
    },
  })

  const toggleAmenity = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(tag)
        ? prev.amenities.filter((item) => item !== tag)
        : [...prev.amenities, tag],
    }))
  }

  const persistListing = async (publishAfter: boolean) => {
    let propertyId = createdPropertyId
    if (!propertyId) {
      const propertyPayload = PropertyCreateSchema.parse({
        area: formData.area,
        public_address: formData.public_address,
        address_private: formData.address_private || formData.public_address,
        lat: parseFloat(formData.lat),
        lng: parseFloat(formData.lng),
      })
      const propertyRaw = await api<unknown>('/properties', {
        method: 'POST',
        body: JSON.stringify(propertyPayload),
      })
      const property = PropertyOutSchema.parse(propertyRaw)
      propertyId = property.id
      setCreatedPropertyId(property.id)
    }

    let unitId = createdUnitId
    const parsedDeposit = parseInt(formData.deposit_months, 10)
    const parsedLease = parseInt(formData.min_lease_months, 10)
    if (!unitId) {
      const unitPayload = UnitCreateSchema.parse({
        property_id: propertyId,
        title: formData.title,
        rent_sen: parseMoney(formData.rent_rm),
        deposit_months: Number.isNaN(parsedDeposit) ? 2 : parsedDeposit,
        available_from: formData.available_from,
        min_lease_months: Number.isNaN(parsedLease) ? 12 : parsedLease,
        gender_policy: formData.gender_policy,
        room_type: formData.room_type || null,
        amenities: formData.amenities,
      })
      const unitRaw = await api<unknown>('/units', {
        method: 'POST',
        body: JSON.stringify(unitPayload),
      })
      const unit = UnitOutSchema.parse(unitRaw)
      unitId = unit.id
      setCreatedUnitId(unit.id)
    }

    const uploadedSet = new Set(uploadedPhotoUrls)
    let nextPosition = uploadedPhotoUrls.length
    for (const url of formData.photos) {
      if (uploadedSet.has(url)) continue
      const photoPayload = PhotoCreateSchema.parse({
        url,
        position: nextPosition,
      })
      await api<unknown>(`/units/${unitId}/photos`, {
        method: 'POST',
        body: JSON.stringify(photoPayload),
      })
      uploadedSet.add(url)
      setUploadedPhotoUrls((prev) => (prev.includes(url) ? prev : [...prev, url]))
      nextPosition += 1
    }

    if (publishAfter) {
      const publishRaw = await api<unknown>(`/units/${unitId}/publish`, {
        method: 'POST',
      })
      PublishUnitOutSchema.parse(publishRaw)
    }
  }

  const saveMutation = useMutation({
    onMutate: () => {
      setSubmitError(null)
    },
    mutationFn: async (publishAfter: boolean) => {
      if (publishAfter && formData.photos.length < 3) {
        throw new Error('At least 3 photos are required before publishing.')
      }
      await persistListing(publishAfter)
    },
    onSuccess: () => {
      setSubmitError(null)
      queryClient.invalidateQueries({ queryKey: ['agent', 'units'] })
      queryClient.invalidateQueries({ queryKey: qk.agent.dashboard() })
      queryClient.invalidateQueries({ queryKey: qk.agent.billing() })
      queryClient.invalidateQueries({ queryKey: ['units'] })
      router.push('/agent/listings')
    },
    onError: (err) => {
      queryClient.invalidateQueries({ queryKey: ['agent', 'units'] })
      queryClient.invalidateQueries({ queryKey: qk.agent.dashboard() })
      if (isListingLimitError(err)) {
        setSubmitError(null)
        setQuotaModalOpen(true)
        return
      }
      setSubmitError(formatApiErrorMessage(err))
    },
  })

  const quota = dashboardQuery.data

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-headline-lg text-on-surface">New Listing</h1>
        <p className="text-on-surface-variant mt-2">Step {step} of 3</p>
      </div>

      <div className="flex gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 h-1 rounded-full transition-all ${
              i + 1 <= step ? 'bg-primary' : 'bg-border'
            }`}
          />
        ))}
      </div>

      {(submitError || dashboardQuery.error) && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {submitError || formatApiErrorMessage(dashboardQuery.error)}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {step === 1 && 'Property Information'}
            {step === 2 && 'Unit Details'}
            {step === 3 && 'Photos & Amenities'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="area">Area</Label>
                <Input
                  id="area"
                  placeholder="Bandar Sunway"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="public_address">Public Building / Street Name</Label>
                <Input
                  id="public_address"
                  placeholder="e.g., Nadayu28, Jalan Lagoon Selatan"
                  value={formData.public_address}
                  onChange={(e) => setFormData({ ...formData, public_address: e.target.value })}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="address_private">Private Unit Address (Hidden from Public)</Label>
                <Input
                  id="address_private"
                  placeholder="e.g., Block B-14-03"
                  value={formData.address_private}
                  onChange={(e) => setFormData({ ...formData, address_private: e.target.value })}
                  className="mt-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lat">Latitude</Label>
                  <Input
                    id="lat"
                    type="number"
                    step="0.0001"
                    value={formData.lat}
                    onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="lng">Longitude</Label>
                  <Input
                    id="lng"
                    type="number"
                    step="0.0001"
                    value={formData.lng}
                    onChange={(e) => setFormData({ ...formData, lng: e.target.value })}
                    className="mt-2"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Unit Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Middle Room at Nadayu28"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="mt-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="rent_rm">Monthly Rent (RM)</Label>
                  <Input
                    id="rent_rm"
                    type="number"
                    min="1"
                    value={formData.rent_rm}
                    onChange={(e) => setFormData({ ...formData, rent_rm: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="deposit_months">Deposit (months)</Label>
                  <Input
                    id="deposit_months"
                    type="number"
                    min="0"
                    value={formData.deposit_months}
                    onChange={(e) => setFormData({ ...formData, deposit_months: e.target.value })}
                    className="mt-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="available_from">Available From</Label>
                  <Input
                    id="available_from"
                    type="date"
                    value={formData.available_from}
                    onChange={(e) => setFormData({ ...formData, available_from: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="min_lease_months">Min Lease (months)</Label>
                  <Input
                    id="min_lease_months"
                    type="number"
                    min="1"
                    value={formData.min_lease_months}
                    onChange={(e) => setFormData({ ...formData, min_lease_months: e.target.value })}
                    className="mt-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="gender_policy">Gender Policy</Label>
                  <Select
                    id="gender_policy"
                    value={formData.gender_policy}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        gender_policy: e.target.value as GenderPolicy,
                      })
                    }
                    className="mt-2"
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
                  <Label htmlFor="room_type">Room Type</Label>
                  <Select
                    id="room_type"
                    value={formData.room_type}
                    onChange={(e) => setFormData({ ...formData, room_type: e.target.value })}
                    className="mt-2"
                  >
                    <option value="master">Master</option>
                    <option value="middle">Middle</option>
                    <option value="single">Single</option>
                    <option value="shared">Shared</option>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <Label>Amenities</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {AMENITY_OPTIONS.map((tag) => {
                    const selected = formData.amenities.includes(tag)
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleAmenity(tag)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-primary bg-primary text-on-primary'
                            : 'border-outline bg-surface text-on-surface-variant hover:border-primary'
                        }`}
                      >
                        {tag.replace('_', ' ')}
                      </button>
                    )
                  })}
                </div>
              </div>

              <PhotoUploader
                photos={formData.photos}
                lockedCount={uploadedPhotoUrls.length}
                onChange={(next) => setFormData({ ...formData, photos: next })}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {step === 3 && quota && (
        <div className="bg-surface-variant p-4 rounded-lg">
          <p className="text-sm text-on-surface-variant">
            Published slots used: {quota.published_count} / {quota.listing_limit}.{' '}
            {quota.published_count >= quota.listing_limit
              ? 'Save as draft now and upgrade when ready to publish.'
              : 'Publishing consumes 1 active listing slot.'}
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3 justify-between">
        <Button
          variant="outline"
          onClick={() => step > 1 && setStep((step - 1) as 1 | 2 | 3)}
          disabled={step === 1 || saveMutation.isPending}
        >
          ← Back
        </Button>

        <div className="flex gap-2">
          {step === 3 && (
            <>
              <Button
                variant="outline"
                onClick={() => saveMutation.mutate(false)}
                disabled={saveMutation.isPending}
                isLoading={saveMutation.isPending && saveMutation.variables === false}
              >
                Save Draft
              </Button>
              <Button
                onClick={() => saveMutation.mutate(true)}
                disabled={saveMutation.isPending}
                isLoading={saveMutation.isPending && saveMutation.variables === true}
              >
                Publish Listing
              </Button>
            </>
          )}
          {step < 3 && (
            <Button onClick={() => setStep((step + 1) as 1 | 2 | 3)}>Next →</Button>
          )}
        </div>
      </div>

      <Dialog open={quotaModalOpen} onOpenChange={setQuotaModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" aria-hidden="true" />
              Listing Limit Reached
            </DialogTitle>
            <DialogDescription>
              Your listing was saved as a draft, but your active Free plan limit (
              {quota?.listing_limit ?? 5}) is full. Upgrade to publish more active rooms.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Link href="/agent/listings">
              <Button variant="outline">View Listings</Button>
            </Link>
            <Link href="/agent/billing">
              <Button>Upgrade Plan</Button>
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
