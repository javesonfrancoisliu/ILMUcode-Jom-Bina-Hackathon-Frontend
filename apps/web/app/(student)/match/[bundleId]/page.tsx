'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckSquare,
  ExternalLink,
  Info,
  UsersRound,
} from 'lucide-react'
import { RoleGate } from '@/components/auth/RoleGate'
import { PhotoGalleryLightbox } from '@/components/listing/PhotoGalleryLightbox'
import { Button } from '@/components/ui/button'
import { ContactRevealSheet } from '@/components/match/ContactRevealSheet'
import { ApiError, api } from '@/lib/api'
import { formatBreakdownLabel } from '@/lib/labels'
import { qk } from '@/lib/queries'
import {
  BundleResultSchema,
  PublicUnitSummarySchema,
  type BundleResult,
  type PublicUnitSummary,
} from '@/lib/schemas'
import { formatMoney } from '@/lib/utils'

const BAND_LABEL: Record<BundleResult['band'], string> = {
  strong: 'Strong match',
  good: 'Good match',
  stretch: 'Stretch match',
}

function BundleDetailContent() {
  const params = useParams<{ bundleId: string }>()
  const bundleId = params.bundleId

  const {
    data: bundle,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: qk.match.bundle(bundleId),
    enabled: Boolean(bundleId),
    queryFn: async () =>
      BundleResultSchema.parse(
        await api<BundleResult>(`/matches/${encodeURIComponent(bundleId)}`)
      ),
  })

  const { data: unit, isError: unitError } = useQuery({
    queryKey: qk.units.detail(bundle?.unit_id || ''),
    enabled: Boolean(bundle?.unit_id),
    queryFn: async () =>
      PublicUnitSummarySchema.parse(
        await api<PublicUnitSummary>(`/units/${encodeURIComponent(bundle?.unit_id || '')}`)
      ),
    retry: false,
  })

  if (isLoading) {
    return (
      <div className="space-y-2xl animate-pulse">
        <div className="h-8 w-44 bg-surface-variant rounded" />
        <div className="h-80 bg-surface-variant rounded-xl" />
      </div>
    )
  }

  if (error || !bundle) {
    const apiError = error instanceof ApiError ? error : null
    return (
      <div className="bg-surface-elevated border border-outline rounded-xl p-3xl space-y-md">
        <div className="flex items-start gap-md text-error">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-title-lg text-on-surface">Match bundle not found</h1>
            <p className="text-body-md text-on-surface-variant">
              {apiError ? apiError.body.message : 'Unable to load this match bundle.'}
              {apiError?.body.trace_id ? ` (Trace ID: ${apiError.body.trace_id})` : ''}
            </p>
          </div>
        </div>
        <div className="flex gap-md">
          <Link
            href="/match"
            className="inline-flex items-center gap-xs px-lg py-sm rounded-lg border border-outline bg-surface text-label-md"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Match Studio
          </Link>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </div>
    )
  }

  const photos = unit?.photos ?? []
  const breakdownEntries = Object.entries(bundle.score_breakdown)

  return (
    <div className="space-y-2xl">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <Link
          href="/match"
          className="inline-flex items-center gap-xs min-h-[44px] px-lg rounded-lg bg-surface-elevated border border-outline text-label-lg text-on-surface hover:bg-mint"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Match Studio
        </Link>

        <span className="inline-flex items-center gap-xs px-lg py-xs rounded-full bg-mint text-on-mint text-label-lg tabular-nums">
          <BadgeCheck className="w-4 h-4 text-primary" aria-hidden="true" />
          {bundle.score} {BAND_LABEL[bundle.band]}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2xl items-start">
        <div className="lg:col-span-8 space-y-2xl">
          <section className="bg-surface-elevated border border-outline rounded-xl overflow-hidden shadow-card">
            <div className="p-lg pb-0">
              <PhotoGalleryLightbox
                photos={photos}
                title={unit?.title || 'Matched student room'}
                emptyLabel="Unit preview"
              />
            </div>

            <div className="p-2xl space-y-lg">
              <div className="flex flex-wrap items-baseline justify-between gap-md">
                <div>
                  <h1 className="font-display text-headline-lg text-on-surface">
                    {unit?.title || 'Matched student room'}
                  </h1>
                  <p className="text-body-md text-on-surface-variant">
                    {unit
                      ? `${unit.property.area}${unit.property.public_address ? ` · ${unit.property.public_address}` : ''}`
                      : 'Verified student unit'}
                  </p>
                </div>

                <Link
                  href={`/units/${encodeURIComponent(bundle.unit_id)}`}
                  className="inline-flex items-center gap-xs text-label-lg text-primary hover:underline"
                >
                  View full room
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              {unit ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-md bg-surface rounded-lg p-lg border border-outline">
                  <div>
                    <p className="text-label-md text-on-surface-variant">Monthly rent</p>
                    <p className="text-stat-md text-on-surface tabular-nums">
                      {formatMoney(unit.rent_sen)}
                    </p>
                  </div>
                  <div>
                    <p className="text-label-md text-on-surface-variant">Deposit</p>
                    <p className="text-title-md text-on-surface tabular-nums">
                      {formatMoney(unit.rent_sen * unit.deposit_months)}
                    </p>
                  </div>
                  <div>
                    <p className="text-label-md text-on-surface-variant">Available</p>
                    <p className="text-title-md text-on-surface tabular-nums">
                      {unit.available_from}
                    </p>
                  </div>
                  <div>
                    <p className="text-label-md text-on-surface-variant">Min lease</p>
                    <p className="text-title-md text-on-surface tabular-nums">
                      {unit.min_lease_months} months
                    </p>
                  </div>
                </div>
              ) : unitError ? (
                <p className="text-body-sm text-warning" role="status">
                  Unable to load live room pricing right now. Open the unit page or retry shortly.
                </p>
              ) : null}
            </div>
          </section>

          <section className="bg-surface-elevated border border-outline rounded-xl p-2xl shadow-card space-y-lg">
            <h2 className="text-headline-sm text-on-surface">Compatibility breakdown</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-lg">
              <div className="space-y-xs">
                <div className="flex justify-between text-label-md">
                  <span>Unit fit</span>
                  <span className="tabular-nums">{bundle.unit_fit}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-variant overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${Math.min(100, Math.max(0, bundle.unit_fit))}%` }}
                  />
                </div>
              </div>

              <div className="space-y-xs">
                <div className="flex justify-between text-label-md">
                  <span>Roommate fit</span>
                  <span className="tabular-nums">{bundle.roommate_fit}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-variant overflow-hidden">
                  <div
                    className="h-full bg-teal rounded-full"
                    style={{ width: `${Math.min(100, Math.max(0, bundle.roommate_fit))}%` }}
                  />
                </div>
              </div>

              {breakdownEntries.map(([label, score]) => (
                <div key={label} className="space-y-xs">
                  <div className="flex justify-between text-label-md">
                    <span>{formatBreakdownLabel(label)}</span>
                    <span className="tabular-nums">{score}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface-variant overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-surface-elevated border border-outline rounded-xl p-2xl shadow-card space-y-md">
            <div className="flex items-center gap-sm">
              <UsersRound className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="text-headline-sm text-on-surface">Masked roommates</h2>
            </div>
            <p className="text-body-md text-on-surface-variant">
              {bundle.roommate_ids.length > 0
                ? `${bundle.roommate_ids.length} compatible student profile(s) matched (${bundle.roommate_fit}% roommate fit). Personal phone numbers and emails stay masked.`
                : 'This recommendation is a single-occupant unit bundle with no paired roommates.'}
            </p>
          </section>

          <section className="bg-surface-elevated border border-outline rounded-xl p-2xl shadow-card space-y-xl">
            <div className="space-y-xs">
              <h2 className="text-headline-sm text-on-surface">Why this fits</h2>
              <p className="text-body-md text-on-surface-variant">{bundle.why}</p>
            </div>

            {bundle.tradeoffs.length > 0 && (
              <div className="space-y-sm">
                <h2 className="text-headline-sm text-on-surface">Trade-offs</h2>
                <div className="space-y-sm">
                  {bundle.tradeoffs.map((item) => (
                    <div
                      key={item}
                      className="rounded-lg bg-warning-container text-on-warning-container p-md flex items-center gap-sm"
                    >
                      <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="text-body-md">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {bundle.verify_next.length > 0 && (
              <div className="space-y-sm">
                <h2 className="text-headline-sm text-on-surface">Confirm before viewing</h2>
                <ul className="space-y-sm text-body-md text-on-surface-variant">
                  {bundle.verify_next.map((item) => (
                    <li key={item} className="flex items-start gap-sm">
                      <CheckSquare className="w-4 h-4 text-primary shrink-0 mt-1" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4">
          <ContactRevealSheet
            unitId={bundle.unit_id}
            unitTitle={unit?.title}
            agent={bundle.agent}
          />
        </aside>
      </div>
    </div>
  )
}

export default function BundleDetailPage() {
  return (
    <RoleGate allowedRole="student">
      <BundleDetailContent />
    </RoleGate>
  )
}
