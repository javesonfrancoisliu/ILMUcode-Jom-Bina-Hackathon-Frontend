/**
 * Agent Billing Page (Stub)
 */

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function BillingPage() {
  return (
    <div className="max-w-2xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-h1 font-display font-bold">Billing & Plans</h1>
        <p className="text-text-secondary mt-2">Manage your subscription</p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-text-primary">Free Plan</p>
              <p className="text-sm text-text-secondary mt-1">
                5 active listings · 10 quotes/month
              </p>
            </div>
            <Badge>Active</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Available Plans */}
      <div>
        <h2 className="text-h3 font-display font-semibold mb-4">Upgrade</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Starter */}
          <Card className="border-brand-blue border-2">
            <CardHeader>
              <CardTitle className="text-h4">Starter</CardTitle>
              <p className="text-text-secondary text-sm mt-2">
                RM 29/month
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-text-secondary">
                <li>✓ 15 active listings</li>
                <li>✓ 50 quotes/month</li>
                <li>✓ Priority support</li>
              </ul>
              <Button className="w-full">Upgrade to Starter</Button>
            </CardContent>
          </Card>

          {/* Pro */}
          <Card>
            <CardHeader>
              <CardTitle className="text-h4">Pro</CardTitle>
              <p className="text-text-secondary text-sm mt-2">
                RM 79/month
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-text-secondary">
                <li>✓ Unlimited listings</li>
                <li>✓ 500 quotes/month</li>
                <li>✓ 24/7 support</li>
              </ul>
              <Button variant="secondary" className="w-full">
                Upgrade to Pro
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quote Top-ups */}
      <Card>
        <CardHeader>
          <CardTitle>Quote Top-ups</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-text-secondary">
            Need more quotes this month?
          </p>
          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-between">
              <span>10 additional quotes</span>
              <span className="text-sm font-semibold">RM 10</span>
            </Button>
            <Button variant="outline" className="w-full justify-between">
              <span>50 additional quotes</span>
              <span className="text-sm font-semibold">RM 40</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
