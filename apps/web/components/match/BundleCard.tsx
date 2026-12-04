'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { BadgeCheck, Info, ShieldCheck, UsersRound } from 'lucide-react'
import { api } from '@/lib/api'
import { BUNDLE_LABELS } from '@/lib/match-helpers'
import { qk } from '@/lib/queries'
import {
  PublicUnitSummarySchema,
  type BundleResult,
  type PublicUnitSummary,
} from '@/lib/schemas'
import { formatMoney } from '@/lib/utils'

const BAND_LABEL: Record<BundleResult['band'], string> = {
  strong: 'Strong',
  good: 'Good',
  stretch: 'Stretch',
}

export function BundleCard({
  bundle,
  index,
}: {
  bundle: BundleResult
  index: number
}) {
  const { data: unit, isError: unitError } = useQuery({
    queryKey: qk.units.detail(bundle.unit_id),
    queryFn: async () =>
      PublicUnitSummarySchema.parse(
        await api<PublicUnitSummary>(`/units/${encodeURIComponent(bundle.unit_id)}`)
      ),
    retry: false,
  })

  const cover = unit
    ? [...unit.photos].sort((a, b) => a.position - b.position)[0]?.url
    : undefined
  const bundleLabel = BUNDLE_LABELS[index] || `Bundle ${index + 1}`

  return (
    <article className="bg-surface-elevated border border-outline rounded-xl overflow-hidden shadow-card flex flex-col justify-between">
      <div>
        <div className="relative aspect-[4/3] bg-surface-variant">
          {cover ? (
            <img
              src={cover}
              alt={unit?.title || bundleLabel}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-body-sm text-on-surface-variant">
              Room preview
            </div>
          )}
          <span className="absolute top-md left-md px-md py-xs rounded-full bg-primary text-on-primary text-label-md">
            {bundleLabel}
          </span>
          <span className="absolute top-md right-md inline-flex items-center gap-xs px-md py-xs rounded-full bg-mint text-on-mint text-label-md tabular-nums">
            <BadgeCheck className="w-4 h-4 text-primary" aria-hidden="true" />
            {bundle.score} {BAND_LABEL[bundle.band]}
          </span>
        </div>

        <div className="p-xl space-y-md">
          <div className="flex items-baseline justify-between gap-sm">
            <h3 className="text-title-lg text-on-surface line-clamp-1">
              {unit?.title || `Room ${bundle.unit_id.slice(0, 8)}`}
            </h3>
            {unit && (
              <span className="text-stat-md text-on-surface tabular-nums shrink-0">
                {formatMoney(unit.rent_sen)}
              </span>
            )}
          </div>

          <p className="text-body-sm text-on-surface-variant">
            {unit
              ? `${unit.property.area} · Unit fit ${bundle.unit_fit}%`
              : unitError
                ? `Room details unavailable · Unit fit ${bundle.unit_fit}%`
                : `Matched student unit · Unit fit ${bundle.unit_fit}%`}
          </p>

          <div className="flex items-center gap-xs text-body-sm text-on-surface">
            <UsersRound className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>
              {bundle.roommate_ids.length > 0
                ? `${bundle.roommate_ids.length} compatible roommate(s) · ${bundle.roommate_fit}% fit`
                : 'Unit-only bundle'}
            </span>
          </div>

          <div className="rounded-lg bg-surface p-md border border-outline-variant space-y-xs">
            <p className="text-label-md text-on-surface">Why it fits</p>
            <p className="text-body-sm text-on-surface-variant">{bundle.why}</p>
          </div>

          {bundle.tradeoffs.length > 0 && (
            <div className="rounded-lg bg-warning-container text-on-warning-container p-md flex items-start gap-xs">
              <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-body-sm">{bundle.tradeoffs[0]}</span>
            </div>
          )}

          <p className="text-body-sm text-on-surface-variant flex items-center gap-xs">
            {bundle.agent.verified ? (
              <BadgeCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {bundle.agent.verified ? 'Verified agent' : 'Agent'}:{' '}
              {bundle.agent.agency || bundle.agent.name || 'RentAja Partner'}
            </span>
          </p>
        </div>
      </div>

      <footer className="p-xl pt-0">
        <Link
          href={`/match/${encodeURIComponent(bundle.bundle_id)}`}
          className="inline-flex items-center justify-center min-h-[48px] w-full rounded-lg bg-primary text-on-primary text-label-lg hover:opacity-90"
        >
          View bundle &amp; reveal contact
        </Link>
      </footer>
    </article>
  )
}
