'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, LocateFixed, MapPin, Search } from 'lucide-react'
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
import { formatAmenityLabel } from '@/lib/labels'
import {
  DEFAULT_LISTING_FORM,
  type ListingFormData,
  applyGeocodeResult,
  applyUniversityPreset,
  buildPropertyPayload,
  buildPropertyUpdatePayload,
  buildUnitCreatePayload,
  buildUnitUpdatePayload,
  validateListingStep,
} from '@/lib/listing-wizard'
import { qk } from '@/lib/queries'
import { getLocalTodayIsoDate } from '@/lib/student-prefs'
import {
  AgentDashboardOutSchema,
  GENDER_POLICY_LABELS,
  type GenderPolicy,
  GeocodeListSchema,
  type GeocodeResultOut,
  GeocodeResultOutSchema,
  PhotoCreateSchema,
  PropertyOutSchema,
  PublishUnitOutSchema,
  UnitOutSchema,
  UniversityListSchema,
} from '@/lib/schemas'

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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [quotaModalOpen, setQuotaModalOpen] = useState(false)
  const [createdPropertyId, setCreatedPropertyId] = useState<string | null>(null)
  const [createdUnitId, setCreatedUnitId] = useState<string | null>(null)
  const [uploadedPhotoUrls, setUploadedPhotoUrls] = useState<string[]>([])
  const [locationQuery, setLocationQuery] = useState('')
  const [geocodeResults, setGeocodeResults] = useState<GeocodeResultOut[] | null>(null)
  const [geocodeError, setGeocodeError] = useState<string | null>(null)
  const [locationFeedback, setLocationFeedback] = useState<string | null>(null)
  const [locatingGps, setLocatingGps] = useState(false)
  const [resolvingLocation, setResolvingLocation] = useState(false)
  const [selectedCampusId, setSelectedCampusId] = useState('')

  const [formData, setFormData] = useState<ListingFormData>(() => ({
    ...DEFAULT_LISTING_FORM,
    available_from: getLocalTodayIsoDate(),
  }))

  const dashboardQuery = useQuery({
    queryKey: qk.agent.dashboard(),
    queryFn: async () => {
      const data = await api<unknown>('/agent/dashboard')
      return AgentDashboardOutSchema.parse(data)
    },
  })

  const universitiesQuery = useQuery({
    queryKey: qk.universities.list(),
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const data = await api<unknown>('/universities')
      return UniversityListSchema.parse(data)
    },
  })

  const campusPresets = useMemo(
    () =>
      (universitiesQuery.data ?? []).filter(
        (uni) => uni.lat != null && uni.lng != null
      ),
    [universitiesQuery.data]
  )

  const geocodeMutation = useMutation({
    mutationFn: async (rawQuery: string) => {
      const cleaned = rawQuery.trim()
      if (cleaned.length < 3) {
        throw new Error('Enter at least 3 characters to search a building or street.')
      }
      const data = await api<unknown>(
        `/geocode/search?q=${encodeURIComponent(cleaned)}&limit=5`
      )
      return GeocodeListSchema.parse(data)
    },
    onMutate: () => {
      setGeocodeError(null)
      setLocationFeedback(null)
    },
    onSuccess: (results) => {
      setGeocodeResults(results)
    },
    onError: (err) => {
      setGeocodeResults(null)
      setGeocodeError(formatApiErrorMessage(err))
    },
  })

  const updateField = <K extends keyof ListingFormData>(
    key: K,
    value: ListingFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    setFieldErrors((prev) => {
      if (!prev[key]) {
        return prev
      }
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const toggleAmenity = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(tag)
        ? prev.amenities.filter((item) => item !== tag)
        : [...prev.amenities, tag],
    }))
  }

  const handleSelectGeocode = (match: GeocodeResultOut) => {
    setFormData((prev) => applyGeocodeResult(prev, match))
    setFieldErrors((prev) => {
      const next = { ...prev }
      delete next.area
      delete next.public_address
      delete next.lat
      delete next.lng
      return next
    })
    setLocationQuery(match.public_address)
    setSelectedCampusId('')
    setGeocodeResults(null)
    setGeocodeError(null)
    setSubmitError(null)
    setLocationFeedback(`Address filled: ${match.public_address} (${match.area})`)
  }

  const handleSelectCampusPreset = (universityId: string) => {
    setSelectedCampusId(universityId)
    const match = campusPresets.find((uni) => uni.id === universityId)
    if (!match) {
      return
    }
    setFormData((prev) => applyUniversityPreset(prev, match))
    setFieldErrors((prev) => {
      const next = { ...prev }
      delete next.area
      delete next.public_address
      delete next.lat
      delete next.lng
      return next
    })
    setLocationQuery(`Near ${match.name}`)
    setGeocodeResults(null)
    setGeocodeError(null)
    setSubmitError(null)
    setLocationFeedback(`Campus area filled: Near ${match.name} (${match.short_name || match.name})`)
  }

  const requestBrowserPosition = (options: PositionOptions): Promise<GeolocationPosition> =>
    new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, options)
    })

  const formatGeolocationError = (err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? Number((err as { code?: unknown }).code)
        : 0
    if (code === 1) {
      return 'Location permission denied. Allow location access in your browser or search an address above.'
    }
    if (code === 2) {
      return 'Could not detect your device location. Try searching your building or picking a nearby university.'
    }
    if (code === 3) {
      return 'Location lookup timed out. Try searching your building or picking a nearby university.'
    }
    return 'Could not read your location. Allow permission, search an address, or enter coordinates.'
  }

  const handleUseCurrentLocation = async () => {
    setGeocodeError(null)
    setLocationFeedback(null)
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setGeocodeError('Browser GPS requires HTTPS or localhost. Search an address or pick a campus instead.')
      return
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeocodeError('Browser GPS is unavailable. Search an address or enter coordinates manually.')
      return
    }

    setLocatingGps(true)
    try {
      let position: GeolocationPosition
      try {
        position = await requestBrowserPosition({
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 60_000,
        })
      } catch (highAccErr) {
        const errCode =
          typeof highAccErr === 'object' && highAccErr !== null && 'code' in highAccErr
            ? Number((highAccErr as { code?: unknown }).code)
            : 0
        if (errCode !== 2 && errCode !== 3) {
          throw highAccErr
        }
        position = await requestBrowserPosition({
          enableHighAccuracy: false,
          timeout: 10_000,
          maximumAge: 300_000,
        })
      }

      const latStr = position.coords.latitude.toFixed(6)
      const lngStr = position.coords.longitude.toFixed(6)
      setFormData((prev) => ({
        ...prev,
        lat: latStr,
        lng: lngStr,
      }))
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next.lat
        delete next.lng
        return next
      })

      try {
        const reversedRaw = await api<unknown>(
          `/geocode/reverse?lat=${encodeURIComponent(latStr)}&lng=${encodeURIComponent(lngStr)}`
        )
        const reversed = GeocodeResultOutSchema.parse(reversedRaw)
        setFormData((prev) => applyGeocodeResult({ ...prev, lat: latStr, lng: lngStr }, reversed))
        setFieldErrors((prev) => {
          const next = { ...prev }
          delete next.area
          delete next.public_address
          delete next.lat
          delete next.lng
          return next
        })
        setLocationQuery(reversed.public_address)
        setGeocodeResults(null)
        setLocationFeedback(`GPS filled: ${reversed.public_address} (${reversed.area})`)
      } catch {
        setLocationFeedback(
          'GPS location pinned. Enter area and public building or street name below.'
        )
      }
    } catch (gpsErr) {
      setGeocodeError(formatGeolocationError(gpsErr))
    } finally {
      setLocatingGps(false)
    }
  }

  const resolveHiddenCoordinates = async (current: ListingFormData): Promise<ListingFormData> => {
    const areaText = current.area.trim()
    const addressText = current.public_address.trim()
    if ((current.lat.trim() && current.lng.trim()) || !areaText || !addressText) {
      return current
    }
    const candidates = [`${addressText}, ${areaText}`, areaText]
    for (const rawQuery of candidates) {
      if (rawQuery.length < 3) continue
      try {
        const raw = await api<unknown>(
          `/geocode/search?q=${encodeURIComponent(rawQuery)}&limit=3`
        )
        const matches = GeocodeListSchema.parse(raw)
        if (matches.length > 0) {
          const pin = matches[0]
          const next = {
            ...current,
            lat: pin.lat.toFixed(6),
            lng: pin.lng.toFixed(6),
          }
          setFormData(next)
          setGeocodeError(null)
          setLocationFeedback(`Location pinned near ${pin.public_address} (${pin.area})`)
          return next
        }
      } catch {
        continue
      }
    }
    return current
  }

  const handleNextStep = async () => {
    let nextFormData = formData
    if (
      step === 1 &&
      nextFormData.area.trim() &&
      nextFormData.public_address.trim() &&
      (!nextFormData.lat.trim() || !nextFormData.lng.trim())
    ) {
      setResolvingLocation(true)
      try {
        nextFormData = await resolveHiddenCoordinates(nextFormData)
      } finally {
        setResolvingLocation(false)
      }
    }

    const check = validateListingStep(step, nextFormData, false)
    if (!check.valid) {
      setFieldErrors(check.fieldErrors)
      if (step === 1 && (check.fieldErrors.lat || check.fieldErrors.lng)) {
        setGeocodeError(
          'Select a location from Search, choose a nearby university, or click Use My GPS to pin coordinates automatically.'
        )
      }
      setSubmitError(check.summary)
      return
    }
    setFieldErrors({})
    setSubmitError(null)
    if (step < 3) {
      setStep((step + 1) as 1 | 2 | 3)
    }
  }

  const persistListing = async (publishAfter: boolean) => {
    let propertyId = createdPropertyId
    if (!propertyId) {
      const propertyPayload = buildPropertyPayload(formData)
      const propertyRaw = await api<unknown>('/properties', {
        method: 'POST',
        body: JSON.stringify(propertyPayload),
      })
      const property = PropertyOutSchema.parse(propertyRaw)
      propertyId = property.id
      setCreatedPropertyId(property.id)
    } else {
      const propertyUpdate = buildPropertyUpdatePayload(formData)
      const propertyRaw = await api<unknown>(`/properties/${propertyId}`, {
        method: 'PATCH',
        body: JSON.stringify(propertyUpdate),
      })
      PropertyOutSchema.parse(propertyRaw)
    }

    let unitId = createdUnitId
    if (!unitId) {
      const unitPayload = buildUnitCreatePayload(propertyId, formData)
      const unitRaw = await api<unknown>('/units', {
        method: 'POST',
        body: JSON.stringify(unitPayload),
      })
      const unit = UnitOutSchema.parse(unitRaw)
      unitId = unit.id
      setCreatedUnitId(unit.id)
    } else {
      const unitUpdate = buildUnitUpdatePayload(formData)
      const unitRaw = await api<unknown>(`/units/${unitId}`, {
        method: 'PATCH',
        body: JSON.stringify(unitUpdate),
      })
      UnitOutSchema.parse(unitRaw)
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
      await persistListing(publishAfter)
    },
    onSuccess: () => {
      setSubmitError(null)
      setFieldErrors({})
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

  const handleSubmit = (publishAfter: boolean) => {
    for (const targetStep of [1, 2, 3] as const) {
      const check = validateListingStep(targetStep, formData, publishAfter)
      if (!check.valid) {
        setFieldErrors(check.fieldErrors)
        setSubmitError(check.summary)
        setStep(targetStep)
        return
      }
    }
    setFieldErrors({})
    saveMutation.mutate(publishAfter)
  }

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

      {(createdPropertyId || createdUnitId) && (
        <div className="rounded-lg border border-border bg-surface-variant px-4 py-3 text-xs text-on-surface-variant">
          Draft progress saved. Any edits you make across Steps 1 to 3 will update this existing draft on retry without creating duplicates.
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
            <div className="space-y-5">
              <div className="rounded-xl border border-border bg-surface-variant/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="location-search" className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                    Find Location in Malaysia
                  </Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleUseCurrentLocation}
                    disabled={locatingGps}
                  >
                    <LocateFixed className="h-3.5 w-3.5 mr-1.5" aria-hidden="true" />
                    {locatingGps ? 'Locating...' : 'Use My GPS'}
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Input
                    id="location-search"
                    placeholder="Search building, condo, or street (e.g., Tamarind Suites Cyberjaya)"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        geocodeMutation.mutate(locationQuery)
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => geocodeMutation.mutate(locationQuery)}
                    disabled={geocodeMutation.isPending}
                    isLoading={geocodeMutation.isPending}
                  >
                    <Search className="h-4 w-4 mr-1.5" aria-hidden="true" />
                    Search
                  </Button>
                </div>

                {campusPresets.length > 0 && (
                  <div>
                    <Label htmlFor="campus-preset" className="text-xs text-on-surface-variant">
                      Or auto-fill near a university campus
                    </Label>
                    <Select
                      id="campus-preset"
                      value={selectedCampusId}
                      onChange={(e) => handleSelectCampusPreset(e.target.value)}
                      className="mt-1.5"
                    >
                      <option value="">Select nearby university (optional)...</option>
                      {campusPresets.map((uni) => (
                        <option key={uni.id} value={uni.id}>
                          {uni.short_name ? `${uni.short_name} - ${uni.name}` : uni.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                )}

                {geocodeError && (
                  <p className="text-xs text-error" role="alert">
                    {geocodeError}
                  </p>
                )}

                {locationFeedback && (
                  <p
                    role="status"
                    className="flex items-center gap-1.5 rounded-lg border border-outline bg-mint/40 px-3 py-2 text-xs text-on-surface"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span>{locationFeedback}</span>
                  </p>
                )}

                {geocodeResults && (
                  <div className="space-y-1.5">
                    {geocodeResults.length === 0 ? (
                      <p className="text-xs text-on-surface-variant">
                        No OpenStreetMap matches found. Try a shorter landmark query, pick a nearby university, or Use My GPS.
                      </p>
                    ) : (
                      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                        {geocodeResults.map((match) => (
                          <li key={`${match.lat}-${match.lng}-${match.label}`}>
                            <button
                              type="button"
                              onClick={() => handleSelectGeocode(match)}
                              className="w-full cursor-pointer px-3 py-2 text-left hover:bg-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors"
                            >
                              <p className="text-sm font-medium text-on-surface">
                                {match.public_address}
                              </p>
                              <p className="text-xs text-on-surface-variant truncate">
                                {match.area} - {match.label}
                              </p>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="area">Area</Label>
                <Input
                  id="area"
                  placeholder="e.g., Cyberjaya"
                  value={formData.area}
                  onChange={(e) => updateField('area', e.target.value)}
                  className="mt-2"
                />
                {fieldErrors.area && (
                  <p className="mt-1 text-xs text-error">{fieldErrors.area}</p>
                )}
              </div>

              <div>
                <Label htmlFor="public_address">Public Building / Street Name</Label>
                <Input
                  id="public_address"
                  placeholder="e.g., Tamarind Suites, Persiaran Multimedia"
                  value={formData.public_address}
                  onChange={(e) => updateField('public_address', e.target.value)}
                  className="mt-2"
                />
                {fieldErrors.public_address && (
                  <p className="mt-1 text-xs text-error">{fieldErrors.public_address}</p>
                )}
              </div>

              <div>
                <Label htmlFor="address_private">Private Unit Address (Hidden from Public)</Label>
                <Input
                  id="address_private"
                  placeholder="e.g., Block B-14-03"
                  value={formData.address_private}
                  onChange={(e) => updateField('address_private', e.target.value)}
                  className="mt-2"
                />
                {fieldErrors.address_private && (
                  <p className="mt-1 text-xs text-error">{fieldErrors.address_private}</p>
                )}
              </div>

              <div className="rounded-lg border border-outline bg-surface px-3 py-2 text-xs text-on-surface-variant">
                {formData.lat.trim() && formData.lng.trim()
                  ? 'Location pinned automatically for commute matching.'
                  : 'Commute location will be pinned automatically from your address when continuing, or pick a campus / GPS above.'}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Unit Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Middle Room at Tamarind Suites"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  className="mt-2"
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-xs text-error">{fieldErrors.title}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="rent_rm">Monthly Rent (RM)</Label>
                  <Input
                    id="rent_rm"
                    type="number"
                    min="1"
                    placeholder="e.g., 750"
                    value={formData.rent_rm}
                    onChange={(e) => updateField('rent_rm', e.target.value)}
                    className="mt-2"
                  />
                  {fieldErrors.rent_rm && (
                    <p className="mt-1 text-xs text-error">{fieldErrors.rent_rm}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="deposit_months">Deposit (months)</Label>
                  <Input
                    id="deposit_months"
                    type="number"
                    min="0"
                    value={formData.deposit_months}
                    onChange={(e) => updateField('deposit_months', e.target.value)}
                    className="mt-2"
                  />
                  {fieldErrors.deposit_months && (
                    <p className="mt-1 text-xs text-error">{fieldErrors.deposit_months}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="available_from">Available From</Label>
                  <Input
                    id="available_from"
                    type="date"
                    value={formData.available_from}
                    onChange={(e) => updateField('available_from', e.target.value)}
                    className="mt-2"
                  />
                  {fieldErrors.available_from && (
                    <p className="mt-1 text-xs text-error">{fieldErrors.available_from}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="min_lease_months">Min Lease (months)</Label>
                  <Input
                    id="min_lease_months"
                    type="number"
                    min="1"
                    value={formData.min_lease_months}
                    onChange={(e) => updateField('min_lease_months', e.target.value)}
                    className="mt-2"
                  />
                  {fieldErrors.min_lease_months && (
                    <p className="mt-1 text-xs text-error">{fieldErrors.min_lease_months}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="gender_policy">Gender Policy</Label>
                  <Select
                    id="gender_policy"
                    value={formData.gender_policy}
                    onChange={(e) =>
                      updateField('gender_policy', e.target.value as GenderPolicy)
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
                    onChange={(e) => updateField('room_type', e.target.value)}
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
                        {formatAmenityLabel(tag)}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <PhotoUploader
                  photos={formData.photos}
                  lockedCount={uploadedPhotoUrls.length}
                  onChange={(next) => updateField('photos', next)}
                />
                {fieldErrors.photos && (
                  <p className="mt-2 text-xs text-error">{fieldErrors.photos}</p>
                )}
              </div>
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
          type="button"
          variant="outline"
          onClick={() => {
            setSubmitError(null)
            setFieldErrors({})
            if (step > 1) {
              setStep((step - 1) as 1 | 2 | 3)
            }
          }}
          disabled={step === 1 || saveMutation.isPending}
        >
          ← Back
        </Button>

        <div className="flex gap-2">
          {step === 3 && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSubmit(false)}
                disabled={saveMutation.isPending}
                isLoading={saveMutation.isPending && saveMutation.variables === false}
              >
                Save Draft
              </Button>
              <Button
                type="button"
                onClick={() => handleSubmit(true)}
                disabled={saveMutation.isPending}
                isLoading={saveMutation.isPending && saveMutation.variables === true}
              >
                Publish Listing
              </Button>
            </>
          )}
          {step < 3 && (
            <Button
              type="button"
              onClick={() => void handleNextStep()}
              isLoading={resolvingLocation}
              disabled={resolvingLocation}
            >
              {resolvingLocation ? 'Pinning location...' : 'Next \u2192'}
            </Button>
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
