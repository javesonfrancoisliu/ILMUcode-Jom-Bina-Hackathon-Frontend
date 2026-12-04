/**
 * QuotaMeter - Display listing and/or quote quotas
 * P4 component. Pass only the quotas relevant to the page.
 */

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface Quota {
  used: number
  limit: number
}

interface QuotaMeterProps {
  listings?: Quota
  quotes?: Quota
  onUpgrade?: () => void
}

function Meter({ label, quota, unit, barColor }: { label: string; quota: Quota; unit: string; barColor: string }) {
  // A limit of 0 or less means "no allowance" – show it as full rather than dividing by zero
  const pct = quota.limit > 0 ? (quota.used / quota.limit) * 100 : 100
  const remaining = Math.max(quota.limit - quota.used, 0)
  const color = pct >= 100 ? 'bg-error' : pct >= 80 ? 'bg-warning-accent' : barColor

  return (
    <div>
      <div className="flex items-center justify-between mb-sm">
        <h3 className="text-label-lg text-on-surface">{label}</h3>
        <span className="text-body-md text-on-surface-variant tabular-nums">
          {quota.used} / {quota.limit}
        </span>
      </div>
      <div
        className="w-full bg-surface-variant rounded-full h-2"
        role="progressbar"
        aria-label={`${label} used`}
        aria-valuemin={0}
        aria-valuemax={quota.limit}
        aria-valuenow={quota.used}
      >
        <div className={`h-2 rounded-full transition-all ${color}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      {pct >= 80 && (
        <p className={`text-body-sm mt-sm ${pct >= 100 ? 'text-error' : 'text-warning'}`}>
          {remaining === 0 ? `No ${unit}s left` : `${remaining} ${unit}${remaining !== 1 ? 's' : ''} remaining`}
        </p>
      )}
    </div>
  )
}

export function QuotaMeter({ listings, quotes, onUpgrade }: QuotaMeterProps) {
  const full = [listings, quotes].some((q) => q && q.used >= q.limit)

  return (
    <Card>
      <CardContent className="p-2xl">
        <div className="space-y-2xl">
          {listings && <Meter label="Listings" quota={listings} unit="slot" barColor="bg-primary" />}
          {quotes && <Meter label="Quotes this month" quota={quotes} unit="quote" barColor="bg-teal" />}

          {full && onUpgrade && (
            <Button onClick={onUpgrade} className="w-full">
              Upgrade Plan
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
