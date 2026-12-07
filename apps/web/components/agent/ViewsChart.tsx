'use client'

import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts'
import { ArrowDownRight, ArrowUpRight, Eye } from 'lucide-react'
import {
  percentChange,
  sumViews,
  type UnitViewsSeries,
  type ViewsRange,
  type ViewsResponse,
} from '@/lib/analytics'
import { cn } from '@/lib/cn'

const RANGES: { value: ViewsRange; label: string }[] = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
]

const LINE_COLORS = ['#066E73', '#FF5364', '#17243D', '#F5A623', '#47546B']
const MAX_COMPARE_LINES = LINE_COLORS.length

type Scope = { kind: 'all' } | { kind: 'property'; id: string } | { kind: 'unit'; id: string }

interface Series {
  key: string
  label: string
  units: UnitViewsSeries[]
}

interface ViewsChartProps {
  data?: ViewsResponse | null
}

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })

const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-MY', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

function ChangeBadge({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="text-label-md text-on-surface-variant">New</span>
  }
  const up = value >= 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span
      className={cn(
        'inline-flex items-center gap-xs text-label-md tabular-nums',
        up ? 'text-primary' : 'text-brand-red'
      )}
    >
      <Icon className="w-4 h-4" aria-hidden="true" />
      {up ? '+' : ''}
      {value.toFixed(0)}%
    </span>
  )
}

function ChartTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-outline bg-surface-elevated px-md py-sm shadow-card">
      <p className="text-label-md text-on-surface-variant mb-xs">{longDate(String(label))}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-sm text-body-sm">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-on-surface-variant">{p.name}</span>
          <span className="ml-auto pl-md font-semibold text-on-surface tabular-nums">
            {Number(p.value).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  )
}

export function ViewsChart({ data = null }: ViewsChartProps) {
  const [range, setRange] = useState<ViewsRange>('30d')
  const [scope, setScope] = useState<Scope>({ kind: 'all' })
  const [compare, setCompare] = useState(false)

  const properties = useMemo(() => {
    const map = new Map<string, { id: string; name: string; units: UnitViewsSeries[] }>()
    for (const u of data?.units ?? []) {
      const p = map.get(u.property_id) ?? { id: u.property_id, name: u.property_name, units: [] }
      p.units.push(u)
      map.set(u.property_id, p)
    }
    return [...map.values()]
  }, [data])

  const unitsInScope = useMemo(() => {
    const units = data?.units ?? []
    if (scope.kind === 'property') return units.filter((u) => u.property_id === scope.id)
    if (scope.kind === 'unit') return units.filter((u) => u.unit_id === scope.id)
    return units
  }, [data, scope])

  const canCompare =
    scope.kind === 'all' ? properties.length > 1 : scope.kind === 'property' && unitsInScope.length > 1
  const comparing = compare && canCompare

  const series: Series[] = useMemo(() => {
    if (!comparing) return [{ key: 's0', label: 'Views', units: unitsInScope }]
    const groups =
      scope.kind === 'all'
        ? properties.map((p) => ({ label: p.name, units: p.units }))
        : unitsInScope.map((u) => ({ label: u.unit_name, units: [u] }))
    return groups
      .sort((a, b) => sumViews(b.units.flatMap((u) => u.points)) - sumViews(a.units.flatMap((u) => u.points)))
      .slice(0, MAX_COMPARE_LINES)
      .map((g, i) => ({ key: `s${i}`, ...g }))
  }, [comparing, scope.kind, properties, unitsInScope])

  const chartData = useMemo(() => {
    const dates = unitsInScope[0]?.points.map((p) => p.date) ?? []
    return dates.map((date, i) => {
      const row: Record<string, string | number> = { date }
      for (const s of series) row[s.key] = s.units.reduce((sum, u) => sum + (u.points[i]?.views ?? 0), 0)
      return row
    })
  }, [unitsInScope, series])

  const total = unitsInScope.reduce((s, u) => s + sumViews(u.points), 0)
  const previous = unitsInScope.reduce((s, u) => s + u.previous_total, 0)
  const peak = chartData.reduce<{ date: string; views: number } | null>((best, row) => {
    const v = series.reduce((s, x) => s + Number(row[x.key]), 0)
    return !best || v > best.views ? { date: String(row.date), views: v } : best
  }, null)

  const breakdown = unitsInScope
    .map((u) => {
      const t = sumViews(u.points)
      return { unit: u, total: t, change: percentChange(t, u.previous_total) }
    })
    .sort((a, b) => b.total - a.total)

  if (!data || data.units.length === 0) {
    return (
      <section
        id="views"
        aria-labelledby="views-heading"
        className="bg-surface-elevated border border-outline rounded-xl p-lg sm:p-2xl shadow-card space-y-lg"
      >
        <div>
          <h2 id="views-heading" className="text-headline-sm text-on-surface flex items-center gap-sm">
            <Eye className="w-5 h-5 text-primary" aria-hidden="true" />
            Listing views
          </h2>
          <p className="text-body-sm text-on-surface-variant mt-xs">
            Detail-page opens by students, one per student per listing per day.
          </p>
        </div>

        <div className="rounded-lg border border-dashed border-outline bg-surface p-2xl text-center space-y-xs">
          <p className="text-title-md text-on-surface">Views analytics coming soon</p>
          <p className="text-body-sm text-on-surface-variant">
            Listing view tracking is not enabled yet. Inquiries, quotes, and contact requests above reflect live activity.
          </p>
        </div>
      </section>
    )
  }

  const scopeValue = scope.kind === 'all' ? 'all' : `${scope.kind}:${scope.id}`
  const onScopeChange = (value: string) => {
    if (value === 'all') return setScope({ kind: 'all' })
    const [kind, id] = value.split(':') as ['property' | 'unit', string]
    setScope({ kind, id })
  }

  return (
    <section
      id="views"
      aria-labelledby="views-heading"
      className="bg-surface-elevated border border-outline rounded-xl p-lg sm:p-2xl shadow-card space-y-2xl"
    >
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-lg">
        <div>
          <h2 id="views-heading" className="text-headline-sm text-on-surface flex items-center gap-sm">
            <Eye className="w-5 h-5 text-primary" aria-hidden="true" />
            Listing views
          </h2>
          <p className="text-body-sm text-on-surface-variant mt-xs">
            Detail-page opens by students, one per student per listing per day.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-md">
          <label className="sr-only" htmlFor="views-scope">
            Show views for
          </label>
          <select
            id="views-scope"
            value={scopeValue}
            onChange={(e) => onScopeChange(e.target.value)}
            className="h-10 rounded-lg border border-outline bg-surface-elevated px-md text-label-lg text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="all">All listings</option>
            {properties.map((p) => (
              <optgroup key={p.id} label={p.name}>
                {p.units.length > 1 && <option value={`property:${p.id}`}>All of {p.name}</option>}
                {p.units.map((u) => (
                  <option key={u.unit_id} value={`unit:${u.unit_id}`}>
                    {p.name} · {u.unit_name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <div role="group" aria-label="Time range" className="inline-flex rounded-lg border border-outline p-xs bg-surface">
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                aria-pressed={range === r.value}
                onClick={() => setRange(r.value)}
                className={cn(
                  'px-md h-8 rounded-sm text-label-md transition-colors duration-state-change',
                  range === r.value ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-variant'
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          <label
            className={cn(
              'inline-flex items-center gap-sm text-label-lg select-none',
              canCompare ? 'text-on-surface cursor-pointer' : 'text-on-surface-variant/50 cursor-not-allowed'
            )}
            title={canCompare ? undefined : 'Pick “All listings” or a property with more than one room'}
          >
            <input
              type="checkbox"
              checked={comparing}
              disabled={!canCompare}
              onChange={(e) => setCompare(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            Compare {scope.kind === 'all' ? 'properties' : 'rooms'}
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-x-3xl gap-y-md">
        <div>
          <p className="text-label-md text-on-surface-variant uppercase tracking-wider">Total views</p>
          <div className="flex items-baseline gap-md mt-xs">
            <p className="text-stat-lg text-on-surface tabular-nums">{total.toLocaleString()}</p>
            <ChangeBadge value={percentChange(total, previous)} />
          </div>
          <p className="text-body-sm text-on-surface-variant">vs previous {range.replace('d', ' days')}</p>
        </div>
        {peak && peak.views > 0 && (
          <div>
            <p className="text-label-md text-on-surface-variant uppercase tracking-wider">Busiest day</p>
            <p className="text-stat-md text-on-surface tabular-nums mt-xs">{peak.views.toLocaleString()}</p>
            <p className="text-body-sm text-on-surface-variant">{longDate(peak.date)}</p>
          </div>
        )}
      </div>

      <div className="h-[280px] -ml-md">
        {total === 0 ? (
          <div className="h-full grid place-items-center text-body-md text-on-surface-variant">
            No views in this period yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="#EAECEF" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={shortDate}
                tick={{ fill: '#47546B', fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: '#DCE3E8' }}
                minTickGap={24}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#47546B', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={44}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#DCE3E8' }} />
              {series.map((s, i) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={LINE_COLORS[i]}
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {comparing && (
        <ul className="flex flex-wrap gap-lg" aria-label="Chart legend">
          {series.map((s, i) => (
            <li key={s.key} className="inline-flex items-center gap-sm text-label-md text-on-surface">
              <span className="w-3 h-3 rounded-full" style={{ background: LINE_COLORS[i] }} />
              {s.label}
            </li>
          ))}
        </ul>
      )}

      {breakdown.length > 1 && (
        <div className="border-t border-outline-variant pt-lg">
          <p className="text-label-md text-on-surface-variant uppercase tracking-wider mb-md">By listing</p>
          <ul className="divide-y divide-outline-variant">
            {breakdown.map(({ unit, total: t, change }) => (
              <li key={unit.unit_id}>
                <button
                  type="button"
                  onClick={() => setScope({ kind: 'unit', id: unit.unit_id })}
                  className="w-full flex items-center gap-lg py-md text-left rounded-sm hover:bg-surface transition-colors duration-state-change"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-title-md text-on-surface truncate">
                      {unit.property_name} · {unit.unit_name}
                    </p>
                    <div className="mt-xs h-1.5 rounded-full bg-surface-variant overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${total ? (t / total) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-title-md text-on-surface tabular-nums w-16 text-right">{t.toLocaleString()}</p>
                  <div className="w-16 text-right">
                    <ChangeBadge value={change} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {scope.kind !== 'all' && (
        <button
          type="button"
          onClick={() => setScope({ kind: 'all' })}
          className="text-label-lg text-primary hover:underline"
        >
          ← Back to all listings
        </button>
      )}
    </section>
  )
}
