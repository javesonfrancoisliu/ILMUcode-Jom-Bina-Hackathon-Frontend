/**
 * Listing view analytics for the agent dashboard.
 *
 * A "view" = one opening of a unit's detail page (public unit page or a match
 * bundle detail), deduplicated to one per viewer per unit per day, excluding
 * the agent's own visits. Search results and bundle cards are not views.
 *
 * Proposed endpoint (not in the frozen contract yet, needs P1):
 *   GET /agent/analytics/views?range=30d
 *   → ViewsResponse
 *
 * Until it exists, getMockViews() returns data in the same shape.
 */

export type ViewsRange = '7d' | '30d' | '90d'

export const RANGE_DAYS: Record<ViewsRange, number> = { '7d': 7, '30d': 30, '90d': 90 }

export interface ViewsPoint {
  date: string // YYYY-MM-DD, agent's local calendar day
  views: number
}

export interface UnitViewsSeries {
  unit_id: string
  unit_name: string
  property_id: string
  property_name: string
  points: ViewsPoint[] // one per day in range, oldest first, zero-filled
  previous_total: number // views in the equal-length period before `from`
}

export interface ViewsResponse {
  range: ViewsRange
  from: string
  to: string
  units: UnitViewsSeries[]
}

// ---------------------------------------------------------------------------
// Mock data (Day 1). Deterministic per unit so numbers don't jump on re-render.
// ---------------------------------------------------------------------------

interface MockUnit {
  unit_id: string
  unit_name: string
  property_id: string
  property_name: string
  base: number // typical daily views at the start of the window
  growth: number // extra daily views gained per day
  publishedDaysAgo: number // no views before this
  seed: number
}

const MOCK_UNITS: MockUnit[] = [
  { unit_id: 'un_201', unit_name: 'Room 3', property_id: 'pr_10', property_name: 'Sunset Villa', base: 14, growth: 0.12, publishedDaysAgo: 200, seed: 11 },
  { unit_id: 'un_202', unit_name: 'Room 1', property_id: 'pr_10', property_name: 'Sunset Villa', base: 8, growth: 0.05, publishedDaysAgo: 200, seed: 23 },
  { unit_id: 'un_204', unit_name: 'Room 2', property_id: 'pr_11', property_name: 'Vista Heights', base: 10, growth: -0.03, publishedDaysAgo: 120, seed: 37 },
  { unit_id: 'un_207', unit_name: 'Master Room', property_id: 'pr_12', property_name: 'Sunway Geo Residences', base: 6, growth: 0.45, publishedDaysAgo: 24, seed: 41 },
]

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function toISODate(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Daily views for a unit over the last `total` days, oldest first. */
function mockDailyViews(u: MockUnit, total: number, today: Date): ViewsPoint[] {
  const rand = mulberry32(u.seed)
  const points: ViewsPoint[] = []
  for (let ago = total - 1; ago >= 0; ago--) {
    const d = new Date(today)
    d.setDate(today.getDate() - ago)
    const noise = rand() // always draw so values are stable regardless of publish date
    if (ago >= u.publishedDaysAgo) {
      points.push({ date: toISODate(d), views: 0 })
      continue
    }
    const daysLive = u.publishedDaysAgo - ago
    const weekend = d.getDay() === 0 || d.getDay() === 6 ? 1.35 : 1 // students browse more on weekends
    const trend = Math.max(1, u.base + u.growth * Math.min(daysLive, 180))
    points.push({ date: toISODate(d), views: Math.round(trend * weekend * (0.7 + noise * 0.6)) })
  }
  return points
}

export function getMockViews(range: ViewsRange, today = new Date()): ViewsResponse {
  const days = RANGE_DAYS[range]
  const units = MOCK_UNITS.map((u) => {
    // Generate both periods in one pass so the current window doesn't change with range.
    const all = mockDailyViews(u, 180, today)
    const current = all.slice(-days)
    const previous = all.slice(-days * 2, -days)
    return {
      unit_id: u.unit_id,
      unit_name: u.unit_name,
      property_id: u.property_id,
      property_name: u.property_name,
      points: current,
      previous_total: previous.reduce((s, p) => s + p.views, 0),
    }
  })
  return { range, from: units[0].points[0].date, to: toISODate(today), units }
}

export function sumViews(points: ViewsPoint[]) {
  return points.reduce((s, p) => s + p.views, 0)
}

/** % change vs previous period; null when there is nothing to compare against. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null
  return ((current - previous) / previous) * 100
}
