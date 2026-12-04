'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  LockKeyhole,
  MapPin,
  Send,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, api } from '@/lib/api'
import { qk } from '@/lib/queries'
import {
  InquiryCreateSchema,
  PublicUnitSummarySchema,
  type InquiryOut,
  type PublicUnitSummary,
} from '@/lib/schemas'
import { formatMoney } from '@/lib/utils'

const POLICY_LABEL: Record<PublicUnitSummary['gender_policy'], string> = {
  any: 'Any gender',
  female_only: 'Female only',
  male_only: 'Male only',
}

export default function UnitDetailPage() {
  const params = useParams<{ id: string }>()
  const unitId = params.id
  const [intent, setIntent] = useState<'ask' | 'viewing' | 'apply'>('viewing')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState<InquiryOut | null>(null)

  useEffect(() => {
    setSubmitted(null)
    setFormError(null)
    setMessage('')
  }, [unitId])

  const { data: unit, isLoading, error, refetch } = useQuery({
    queryKey: qk.units.detail(unitId),
    queryFn: async () =>
      PublicUnitSummarySchema.parse(
        await api<PublicUnitSummary>(`/units/${encodeURIComponent(unitId)}`)
      ),
    enabled: Boolean(unitId),
  })

  const inquiryMutation = useMutation({
    mutationFn: (payload: { unit_id: string; intent: string; message?: string | null }) =>
      api<InquiryOut>('/inquiries', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (created) => {
      setSubmitted(created)
      setMessage('')
      setFormError(null)
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setFormError('Please sign in with a student account before sending an inquiry.')
          return
        }
        setFormError(
          err.body.trace_id
            ? `${err.body.message} (Trace ID: ${err.body.trace_id})`
            : err.body.message
        )
        return
      }
      setFormError('Unable to send inquiry right now.')
    },
  })

  function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    const parsed = InquiryCreateSchema.safeParse({
      unit_id: unitId,
      intent,
      message: message.trim() || null,
    })
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Invalid inquiry details.')
      return
    }
    inquiryMutation.mutate(parsed.data)
  }

  if (isLoading) {
    return (
      <div className="space-y-2xl animate-pulse">
        <div className="h-6 w-36 bg-surface-variant rounded" />
        <div className="h-80 bg-surface-variant rounded-xl" />
        <div className="h-48 bg-surface-variant rounded-xl" />
      </div>
    )
  }

  if (error || !unit) {
    const apiError = error instanceof ApiError ? error : null
    return (
      <div className="bg-surface-elevated border border-outline rounded-xl p-3xl space-y-md">
        <div className="flex items-start gap-md text-error">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-title-lg text-on-surface">Room not available</h1>
            <p className="text-body-md text-on-surface-variant">
              {apiError ? apiError.body.message : 'Unable to fetch room details.'}
              {apiError?.body.trace_id ? ` (Trace ID: ${apiError.body.trace_id})` : ''}
            </p>
          </div>
        </div>
        <div className="flex gap-md">
          <Link
            href="/discover"
            className="inline-flex items-center gap-xs px-lg py-sm rounded-lg border border-outline bg-surface text-label-md"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Discover
          </Link>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </div>
    )
  }

  const photos = [...unit.photos].sort((a, b) => a.position - b.position)

  return (
    <div className="space-y-2xl">
      <Link
        href="/discover"
        className="inline-flex items-center gap-xs text-label-md text-on-surface-variant hover:text-on-surface"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Discover
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2xl items-start">
        <div className="lg:col-span-7 space-y-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            {photos.length > 0 ? (
              photos.slice(0, 4).map((photo, index) => (
                <div
                  key={photo.id}
                  className={`rounded-xl overflow-hidden border border-outline bg-surface-variant ${
                    index === 0 ? 'sm:col-span-2 aspect-[16/10]' : 'aspect-[4/3]'
                  }`}
                >
                  <img
                    src={photo.url}
                    alt={`${unit.title || 'Room'} photo ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))
            ) : (
              <div className="sm:col-span-2 aspect-[16/10] rounded-xl border border-outline bg-surface-variant flex items-center justify-center text-on-surface-variant">
                No photos uploaded yet
              </div>
            )}
          </div>

          <section className="bg-surface-elevated border border-outline rounded-xl p-2xl space-y-lg">
            <div className="flex flex-wrap items-start justify-between gap-lg">
              <div className="space-y-xs">
                <div className="flex flex-wrap gap-xs">
                  <Badge variant="secondary">{POLICY_LABEL[unit.gender_policy]}</Badge>
                  {unit.room_type && (
                    <Badge variant="outline" className="capitalize">
                      {unit.room_type} room
                    </Badge>
                  )}
                </div>
                <h1 className="font-display text-headline-lg text-on-surface">
                  {unit.title || 'Student Room'}
                </h1>
                <p className="text-body-md text-on-surface-variant flex items-center gap-xs">
                  <MapPin className="w-4 h-4 shrink-0" />
                  {unit.property.area}
                  {unit.property.public_address ? ` · ${unit.property.public_address}` : ''}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-stat-lg text-primary tabular-nums">
                  {formatMoney(unit.rent_sen)}
                  <span className="text-body-md font-normal text-on-surface-variant">/mo</span>
                </p>
                <p className="text-body-sm text-on-surface-variant">
                  Deposit: {unit.deposit_months} month(s)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-md pt-md border-t border-outline-variant">
              <div>
                <p className="text-label-sm text-on-surface-variant">Available from</p>
                <p className="text-title-md text-on-surface flex items-center gap-xs mt-xs">
                  <Calendar className="w-4 h-4 text-primary" />
                  {unit.available_from}
                </p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Minimum lease</p>
                <p className="text-title-md text-on-surface mt-xs">
                  {unit.min_lease_months} months
                </p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Property status</p>
                <p className="text-title-md text-on-surface mt-xs">
                  {unit.property.verified ? 'Verified building' : 'Listed property'}
                </p>
              </div>
            </div>

            {unit.amenities.length > 0 && (
              <div className="space-y-sm pt-md border-t border-outline-variant">
                <h2 className="text-title-md text-on-surface">Included amenities</h2>
                <div className="flex flex-wrap gap-sm">
                  {unit.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="px-md py-xs rounded-full bg-surface border border-outline text-label-md text-on-surface"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5 space-y-xl">
          <section className="bg-surface-elevated border border-outline rounded-xl p-2xl space-y-md shadow-card">
            <div className="flex items-center justify-between gap-md">
              <div>
                <p className="text-label-sm text-on-surface-variant uppercase">Listing agent</p>
                <p className="text-title-lg text-on-surface mt-xs">
                  {unit.agent.name || 'RentAja Agent'}
                </p>
              </div>
              {unit.agent.verified ? (
                <Badge className="bg-mint text-on-mint border border-outline gap-xs">
                  <BadgeCheck className="w-4 h-4 text-primary" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-xs">
                  <ShieldCheck className="w-4 h-4" />
                  Pending verification
                </Badge>
              )}
            </div>

            <div className="rounded-lg bg-surface border border-outline p-md flex items-start gap-sm text-body-sm text-on-surface-variant">
              <LockKeyhole className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>
                Phone, WhatsApp, and email stay hidden until you request contact inside a match bundle.
              </span>
            </div>

            <Link
              href="/match"
              className="w-full inline-flex items-center justify-center min-h-[44px] px-xl rounded-lg bg-mint text-on-mint border border-outline text-label-lg hover:bg-mint-hover transition-colors"
            >
              Match this area with roommates
            </Link>
          </section>

          <section className="bg-surface-elevated border border-outline rounded-xl p-2xl space-y-lg shadow-card">
            <div>
              <h2 className="text-title-lg text-on-surface">Ask the agent for a quote</h2>
              <p className="text-body-sm text-on-surface-variant mt-xs">
                Send a structured inquiry to receive an itemized move-in quote.
              </p>
            </div>

            {submitted ? (
              <div className="rounded-xl bg-mint/40 border border-outline p-lg space-y-sm">
                <div className="flex items-center gap-sm text-primary font-semibold">
                  <CheckCircle2 className="w-5 h-5" />
                  Inquiry sent ({submitted.status})
                </div>
                <p className="text-body-sm text-on-surface-variant">
                  Reference ID: {submitted.inquiry_id}
                </p>
                <Button variant="outline" size="sm" onClick={() => setSubmitted(null)}>
                  Send another question
                </Button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-md">
                <div className="space-y-xs">
                  <label htmlFor="inquiry-intent" className="text-label-md text-on-surface">
                    Inquiry type
                  </label>
                  <select
                    id="inquiry-intent"
                    value={intent}
                    onChange={(e) => setIntent(e.target.value as 'ask' | 'viewing' | 'apply')}
                    className="flex h-10 w-full rounded-md border border-outline bg-surface-elevated px-md py-sm text-body-md text-on-surface"
                  >
                    <option value="viewing">Book viewing</option>
                    <option value="ask">Ask a question</option>
                    <option value="apply">Request tenancy quote</option>
                  </select>
                </div>

                <div className="space-y-xs">
                  <label htmlFor="inquiry-message" className="text-label-md text-on-surface">
                    Message (optional)
                  </label>
                  <Textarea
                    id="inquiry-message"
                    rows={3}
                    maxLength={1000}
                    placeholder="Share your move-in date, lease duration, or questions..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                {formError && (
                  <p className="text-body-sm text-error" role="alert">
                    {formError}
                  </p>
                )}

                <Button type="submit" className="w-full" isLoading={inquiryMutation.isPending}>
                  <Send className="w-4 h-4 mr-sm" />
                  Send inquiry
                </Button>
              </form>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
