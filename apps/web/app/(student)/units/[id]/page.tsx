'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useAuth } from '@clerk/nextjs'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  LockKeyhole,
  MapPin,
  Send,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { useClerkEnabled } from '@/components/providers/Providers'
import { PhotoGalleryLightbox } from '@/components/listing/PhotoGalleryLightbox'
import { UnitRoommatesSection } from '@/components/listing/UnitRoommatesSection'
import { ContactRevealSheet } from '@/components/match/ContactRevealSheet'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, api } from '@/lib/api'
import { AUTH_ME_STALE_TIME_MS, type UserRole } from '@/lib/auth'
import { cn } from '@/lib/cn'
import { formatAmenityLabel, formatRoomTypeLabel, formatStatusLabel } from '@/lib/labels'
import { qk } from '@/lib/queries'
import {
  GENDER_POLICY_LABELS,
  InquiryCreateSchema,
  MeOutSchema,
  PublicUnitSummarySchema,
  StudentInquiriesPageSchema,
  type InquiryOut,
  type PublicUnitSummary,
  type StudentInquiryItem,
} from '@/lib/schemas'
import {
  findActiveUnitInquiry,
  isInquiryConflictError,
  resolveInquiryPanelState,
} from '@/lib/unit-inquiry'
import { formatMoney } from '@/lib/utils'

function scrollToRoommatesSection() {
  const el = document.getElementById('unit-roommates')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function RoommateActionsCta() {
  return (
    <div className="space-y-xs">
      <button
        type="button"
        onClick={scrollToRoommatesSection}
        className="w-full inline-flex items-center justify-center gap-xs min-h-[44px] px-xl rounded-lg bg-mint text-on-mint border border-outline text-label-lg hover:bg-mint-hover active:scale-[0.985] transition-all duration-150 motion-reduce:transform-none"
      >
        <UsersRound className="w-4 h-4 text-primary" aria-hidden="true" />
        View compatible roommates
      </button>
      <Link
        href="/match"
        className="w-full inline-flex items-center justify-center gap-xs py-xs text-label-md text-primary hover:underline"
      >
        Compare room bundles in Match Studio
        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
    </div>
  )
}

function InquiryPanel({
  unitId,
  agentId,
  unitTitle,
  role,
  inquiriesEnabled,
}: {
  unitId: string
  agentId: string
  unitTitle: string | null
  role?: UserRole | null
  inquiriesEnabled: boolean
}) {
  const queryClient = useQueryClient()
  const [intent, setIntent] = useState<'ask' | 'viewing' | 'apply'>('viewing')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState<InquiryOut | null>(null)

  useEffect(() => {
    setSubmitted(null)
    setFormError(null)
    setMessage('')
  }, [unitId])

  const studentInquiriesQuery = useQuery({
    queryKey: qk.student.inquiries(),
    enabled: Boolean(unitId) && inquiriesEnabled,
    staleTime: 30_000,
    retry: false,
    queryFn: async () =>
      StudentInquiriesPageSchema.parse(
        await api<unknown>('/inquiries?limit=50')
      ),
  })

  const existingInquiry: StudentInquiryItem | null = findActiveUnitInquiry(
    unitId,
    studentInquiriesQuery.data?.data
  )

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
      void queryClient.invalidateQueries({ queryKey: qk.student.inquiries() })
    },
    onError: (err) => {
      if (isInquiryConflictError(err) && err instanceof ApiError) {
        const details =
          err.body.details && typeof err.body.details === 'object'
            ? (err.body.details as Record<string, unknown>)
            : null
        const rawInquiryId = details?.inquiry_id
        const existingInquiries = queryClient.getQueryData<{ data?: StudentInquiryItem[] }>(
          qk.student.inquiries()
        )?.data
        const matchedExisting = existingInquiries?.find((item) => item.inquiry_id === rawInquiryId)
        setSubmitted({
          inquiry_id: typeof rawInquiryId === 'string' && rawInquiryId ? rawInquiryId : 'active',
          unit_id: unitId,
          unit_title: unitTitle,
          agent_id: agentId,
          intent,
          status: matchedExisting?.status ?? 'open',
          created_at: matchedExisting?.created_at ?? new Date().toISOString(),
        })
        setFormError(null)
        void queryClient.invalidateQueries({ queryKey: qk.student.inquiries() })
        return
      }
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setFormError('Please sign in with a student account before sending an inquiry.')
          return
        }
        setFormError(err.body.message)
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

  const panelState = resolveInquiryPanelState({
    role,
    submitted,
    existingInquiry,
  })

  if (panelState.kind === 'role_blocked') {
    return (
      <div className="rounded-xl bg-surface border border-outline p-lg space-y-sm text-body-sm text-on-surface-variant">
        <p className="text-title-sm text-on-surface">Student account required</p>
        <p>
          You are currently signed in as {panelState.role === 'admin' ? 'an admin' : 'an agent'}. Only student accounts can send room inquiries.
        </p>
      </div>
    )
  }

  if (panelState.kind === 'active_inquiry') {
    return (
      <div className="rounded-xl bg-mint/40 border border-outline p-lg space-y-md">
        <div className="flex items-center gap-sm text-primary font-semibold">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>
            {panelState.createdNow ? 'Inquiry sent' : 'Active inquiry on this room'} ({formatStatusLabel(panelState.status)})
          </span>
        </div>
        <p className="text-body-sm text-on-surface-variant">
          {panelState.inquiryId !== 'active'
            ? `Reference ID: ${panelState.inquiryId}`
            : 'Check your student inbox to view status updates and any agent quote.'}
        </p>
        <Link
          href="/inbox"
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'inline-flex items-center gap-xs')}
        >
          Open My Inbox
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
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
  )
}

function LockedAgentCard({
  agent,
  message,
  showSignIn = false,
}: {
  agent: PublicUnitSummary['agent']
  message: string
  showSignIn?: boolean
}) {
  return (
    <section className="bg-surface-elevated border border-outline rounded-xl p-2xl space-y-md shadow-card">
      <div className="flex items-center justify-between gap-md">
        <div>
          <p className="text-label-sm text-on-surface-variant uppercase">Listing agent</p>
          <p className="text-title-lg text-on-surface mt-xs">
            {agent.name || 'RentAja Agent'}
          </p>
        </div>
        {agent.verified ? (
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
        <span>{message}</span>
      </div>

      {showSignIn && (
        <Link
          href="/sign-in"
          className={cn(buttonVariants({ variant: 'default' }), 'w-full')}
        >
          Sign in to request contact
        </Link>
      )}

      <RoommateActionsCta />
    </section>
  )
}

function ClerkContactSection({
  unitId,
  unitTitle,
  agent,
}: {
  unitId: string
  unitTitle: string | null
  agent: PublicUnitSummary['agent']
}) {
  const { isSignedIn } = useAuth()
  const meQuery = useQuery({
    queryKey: qk.auth.me(),
    enabled: Boolean(isSignedIn),
    staleTime: AUTH_ME_STALE_TIME_MS,
    retry: false,
    queryFn: async () => MeOutSchema.parse(await api<unknown>('/me')),
  })

  if (isSignedIn && meQuery.data?.role === 'student') {
    return (
      <div className="space-y-md">
        <ContactRevealSheet
          unitId={unitId}
          unitTitle={unitTitle}
          sticky={false}
          agent={{
            name: agent.name,
            agency: null,
            verified: agent.verified,
            response_time: null,
          }}
        />
        <RoommateActionsCta />
      </div>
    )
  }

  return (
    <LockedAgentCard
      agent={agent}
      showSignIn={!isSignedIn}
      message={
        isSignedIn && meQuery.data?.role && meQuery.data.role !== 'student'
          ? 'Student account required to reveal agent phone, WhatsApp, and email.'
          : 'Sign in with a student account to request this agent\u2019s direct phone, WhatsApp, and email.'
      }
    />
  )
}

function ClerkInquiryPanel({
  unitId,
  agentId,
  unitTitle,
}: {
  unitId: string
  agentId: string
  unitTitle: string | null
}) {
  const { isSignedIn } = useAuth()
  const meQuery = useQuery({
    queryKey: qk.auth.me(),
    enabled: Boolean(isSignedIn),
    staleTime: AUTH_ME_STALE_TIME_MS,
    retry: false,
    queryFn: async () => MeOutSchema.parse(await api<unknown>('/me')),
  })

  return (
    <InquiryPanel
      unitId={unitId}
      agentId={agentId}
      unitTitle={unitTitle}
      role={isSignedIn ? meQuery.data?.role : null}
      inquiriesEnabled={Boolean(isSignedIn) && meQuery.data?.role === 'student'}
    />
  )
}

function ClerkUnitRoommatesSection({
  unitId,
  unitTitle,
  genderPolicy,
}: {
  unitId: string
  unitTitle: string | null
  genderPolicy: PublicUnitSummary['gender_policy']
}) {
  const { isSignedIn } = useAuth()
  const meQuery = useQuery({
    queryKey: qk.auth.me(),
    enabled: Boolean(isSignedIn),
    staleTime: AUTH_ME_STALE_TIME_MS,
    retry: false,
    queryFn: async () => MeOutSchema.parse(await api<unknown>('/me')),
  })

  return (
    <UnitRoommatesSection
      unitId={unitId}
      unitTitle={unitTitle}
      genderPolicy={genderPolicy}
      isSignedIn={Boolean(isSignedIn)}
      isStudent={Boolean(isSignedIn) && meQuery.data?.role === 'student'}
      role={isSignedIn ? meQuery.data?.role : null}
    />
  )
}

export default function UnitDetailPage() {
  const params = useParams<{ id: string }>()
  const unitId = params.id
  const clerkEnabled = useClerkEnabled()

  const { data: unit, isLoading, error, refetch } = useQuery({
    queryKey: qk.units.detail(unitId),
    queryFn: async () =>
      PublicUnitSummarySchema.parse(
        await api<PublicUnitSummary>(`/units/${encodeURIComponent(unitId)}`)
      ),
    enabled: Boolean(unitId),
  })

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
          <PhotoGalleryLightbox photos={unit.photos} title={unit.title || 'Room'} />

          <section className="bg-surface-elevated border border-outline rounded-xl p-2xl space-y-lg">
            <div className="flex flex-wrap items-start justify-between gap-lg">
              <div className="space-y-xs">
                <div className="flex flex-wrap gap-xs">
                  <Badge variant="secondary">{GENDER_POLICY_LABELS[unit.gender_policy]}</Badge>
                  {unit.room_type && (
                    <Badge variant="outline">
                      {formatRoomTypeLabel(unit.room_type)}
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
                      {formatAmenityLabel(amenity)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {clerkEnabled ? (
            <ClerkUnitRoommatesSection
              unitId={unitId}
              unitTitle={unit.title ?? null}
              genderPolicy={unit.gender_policy}
            />
          ) : (
            <UnitRoommatesSection
              unitId={unitId}
              unitTitle={unit.title ?? null}
              genderPolicy={unit.gender_policy}
              isSignedIn={false}
              isStudent={false}
              role={null}
            />
          )}
        </div>

        <aside className="lg:col-span-5 space-y-xl">
          {clerkEnabled ? (
            <ClerkContactSection
              unitId={unitId}
              unitTitle={unit.title ?? null}
              agent={unit.agent}
            />
          ) : (
            <LockedAgentCard
              agent={unit.agent}
              message="Sign in with a student account to reveal agent phone, WhatsApp, and email."
            />
          )}

          <section
            id="unit-inquiry-panel"
            className="bg-surface-elevated border border-outline rounded-xl p-2xl space-y-lg shadow-card scroll-mt-24"
          >
            <div>
              <h2 className="text-title-lg text-on-surface">Ask the agent for a quote</h2>
              <p className="text-body-sm text-on-surface-variant mt-xs">
                Send a structured inquiry to receive an itemized move-in quote.
              </p>
            </div>

            {clerkEnabled ? (
              <ClerkInquiryPanel
                unitId={unitId}
                agentId={unit.property_id}
                unitTitle={unit.title}
              />
            ) : (
              <InquiryPanel
                unitId={unitId}
                agentId={unit.property_id}
                unitTitle={unit.title}
                inquiriesEnabled={false}
              />
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
