/**
 * QuotaMeter - Display listing and quote quotas
 * P4 component
 */

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface QuotaMeterProps {
  listings: { used: number; limit: number }
  quotes: { used: number; limit: number }
  onUpgrade?: () => void
}

export function QuotaMeter({ listings, quotes, onUpgrade }: QuotaMeterProps) {
  const listingPercentage = (listings.used / listings.limit) * 100
  const quotePercentage = (quotes.used / quotes.limit) * 100

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Listings Quota */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-text-primary">Listings</h3>
              <span className="text-sm text-text-secondary">
                {listings.used} / {listings.limit}
              </span>
            </div>
            <div className="w-full bg-bg-pale-blue rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  listingPercentage >= 100
                    ? 'bg-semantic-error'
                    : listingPercentage >= 80
                    ? 'bg-semantic-warning'
                    : 'bg-brand-blue'
                }`}
                style={{ width: `${Math.min(listingPercentage, 100)}%` }}
              />
            </div>
            {listingPercentage >= 80 && (
              <p className="text-xs text-semantic-warning mt-2">
                {listings.limit - listings.used} slot{listings.limit - listings.used !== 1 ? 's' : ''} remaining
              </p>
            )}
          </div>

          {/* Quotes Quota */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-text-primary">Quotes</h3>
              <span className="text-sm text-text-secondary">
                {quotes.used} / {quotes.limit}
              </span>
            </div>
            <div className="w-full bg-bg-pale-blue rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  quotePercentage >= 100
                    ? 'bg-semantic-error'
                    : quotePercentage >= 80
                    ? 'bg-semantic-warning'
                    : 'bg-brand-teal'
                }`}
                style={{ width: `${Math.min(quotePercentage, 100)}%` }}
              />
            </div>
            {quotePercentage >= 80 && (
              <p className="text-xs text-semantic-warning mt-2">
                {quotes.limit - quotes.used} quote{quotes.limit - quotes.used !== 1 ? 's' : ''} remaining this month
              </p>
            )}
          </div>

          {/* Upgrade Button */}
          {(listingPercentage >= 100 || quotePercentage >= 100) && (
            <Button onClick={onUpgrade} className="w-full">
              Upgrade Plan
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
