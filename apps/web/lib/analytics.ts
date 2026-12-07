export type ViewsRange = '7d' | '30d' | '90d'

export const RANGE_DAYS: Record<ViewsRange, number> = { '7d': 7, '30d': 30, '90d': 90 }

export interface ViewsPoint {
  date: string
  views: number
}

export interface UnitViewsSeries {
  unit_id: string
  unit_name: string
  property_id: string
  property_name: string
  points: ViewsPoint[]
  previous_total: number
}

export interface ViewsResponse {
  range: ViewsRange
  from: string
  to: string
  units: UnitViewsSeries[]
}

export function toISODate(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function sumViews(points: ViewsPoint[]) {
  return points.reduce((s, p) => s + p.views, 0)
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null
  return ((current - previous) / previous) * 100
}
