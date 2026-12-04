'use client'

import { useQuery } from '@tanstack/react-query'
import { Building2, ShieldCheck, Sparkles } from 'lucide-react'
import { api } from '@/lib/api'
import { qk } from '@/lib/queries'
import { PublicStatsSchema, type PublicStats } from '@/lib/schemas'

export function LiveStatsStrip() {
  const { data, isLoading, isError } = useQuery({
    queryKey: qk.stats.public(),
    queryFn: async () => PublicStatsSchema.parse(await api<PublicStats>('/stats/public')),
    retry: false,
  })

  const formatStat = (value: number | undefined) => {
    if (isLoading) return '...'
    if (isError || value === undefined) return '--'
    return String(value)
  }

  const items = [
    {
      icon: Building2,
      value: formatStat(data?.units_count),
      label: 'Published rooms near campuses',
    },
    {
      icon: ShieldCheck,
      value: formatStat(data?.agents_count),
      label: 'Registered property agents',
    },
    {
      icon: Sparkles,
      value: '3',
      label: 'Ranked room + roommate bundles per run',
    },
  ]

  return (
    <section className="border-y border-outline bg-surface-elevated">
      <div className="max-w-[1200px] mx-auto px-lg sm:px-2xl py-2xl">
        <p className="text-label-md text-on-surface-variant uppercase tracking-wider mb-lg">
          Live marketplace snapshot
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2xl">
          {items.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-lg">
              <div className="w-12 h-12 rounded-lg bg-mint flex items-center justify-center text-primary">
                <Icon className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-stat-lg text-on-surface tabular-nums">{value}</p>
                <p className="text-body-md text-on-surface-variant">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
