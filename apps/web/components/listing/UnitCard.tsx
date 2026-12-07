'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BadgeCheck, Calendar, MapPin, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatAmenityLabel, formatRoomTypeLabel } from '@/lib/labels'
import { GENDER_POLICY_LABELS, type PublicUnitSummary } from '@/lib/schemas'
import { isSafeImageUrl } from '@/lib/unit-inquiry'
import { formatMoney } from '@/lib/utils'

export function UnitCard({ unit }: { unit: PublicUnitSummary }) {
  const rawCover = [...unit.photos].sort((a, b) => a.position - b.position)[0]?.url
  const cover = isSafeImageUrl(rawCover) ? rawCover : undefined
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [cover])

  return (
    <Link
      href={`/units/${unit.id}`}
      className="group bg-surface-elevated border border-outline rounded-xl overflow-hidden shadow-card hover:border-primary transition-colors flex flex-col"
    >
      <div className="aspect-[4/3] bg-surface-variant relative overflow-hidden">
        {cover && !imageFailed ? (
          <img
            src={cover}
            alt={unit.title || `${unit.property.area} room`}
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-body-sm text-on-surface-variant">
            {cover ? 'Photo unavailable' : 'No photo uploaded'}
          </div>
        )}
        <div className="absolute top-md left-md flex flex-wrap gap-xs">
          <Badge variant="secondary" className="bg-surface-elevated/95 text-on-surface">
            {GENDER_POLICY_LABELS[unit.gender_policy]}
          </Badge>
          {unit.room_type && (
            <Badge variant="outline" className="bg-surface-elevated/95">
              {formatRoomTypeLabel(unit.room_type)}
            </Badge>
          )}
        </div>
      </div>

      <div className="p-xl flex-1 flex flex-col justify-between gap-md">
        <div className="space-y-xs">
          <div className="flex items-start justify-between gap-md">
            <h2 className="text-title-md text-on-surface line-clamp-1">
              {unit.title || 'Student room'}
            </h2>
            <p className="text-title-md font-bold text-primary tabular-nums shrink-0">
              {formatMoney(unit.rent_sen)}
              <span className="text-body-sm font-normal text-on-surface-variant">/mo</span>
            </p>
          </div>
          <p className="text-body-sm text-on-surface-variant flex items-center gap-xs">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {unit.property.area}
              {unit.property.public_address ? ` · ${unit.property.public_address}` : ''}
            </span>
          </p>
        </div>

        <div className="space-y-sm pt-sm border-t border-outline-variant">
          <div className="flex flex-wrap gap-xs">
            {unit.amenities.slice(0, 3).map((amenity) => (
              <span
                key={amenity}
                className="px-sm py-0.5 rounded-full bg-surface text-label-sm text-on-surface-variant border border-outline"
              >
                {formatAmenityLabel(amenity)}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
            <span className="inline-flex items-center gap-xs">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              From {unit.available_from}
            </span>
            <span className="inline-flex items-center gap-xs">
              {unit.agent.verified ? (
                <>
                  <BadgeCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span className="text-primary font-medium">
                    {unit.agent.name || 'Verified agent'}
                  </span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{unit.agent.name || 'Agent'}</span>
                </>
              )}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
