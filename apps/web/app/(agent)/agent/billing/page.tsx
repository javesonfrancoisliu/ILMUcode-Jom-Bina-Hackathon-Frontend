'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { QuotaMeter } from '@/components/listing/QuotaMeter'
import { api } from '@/lib/api'
import { formatApiErrorMessage } from '@/lib/agent-helpers'
import { qk } from '@/lib/queries'
import { AgentQuotaOutSchema, BillingPlanOutSchema } from '@/lib/schemas'

export default function BillingPage() {
  const [upgradeNotice, setUpgradeNotice] = useState<string | null>(null)

  const billingQuery = useQuery({
    queryKey: qk.agent.billing(),
    queryFn: async () => BillingPlanOutSchema.parse(await api<unknown>('/billing/plan')),
  })

  const quotaQuery = useQuery({
    queryKey: qk.agent.quota(),
    queryFn: async () => AgentQuotaOutSchema.parse(await api<unknown>('/agent/quota')),
  })

  const plan = billingQuery.data
  const quota = quotaQuery.data

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="font-display text-headline-lg text-on-surface">Billing & Plans</h1>
        <p className="text-on-surface-variant mt-2">
          Live active listing allowance and monthly quote credits
        </p>
      </div>

      {(billingQuery.error || quotaQuery.error) && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {formatApiErrorMessage(billingQuery.error || quotaQuery.error)}
        </div>
      )}

      {upgradeNotice && (
        <div role="status" className="rounded-lg border border-outline bg-surface-variant p-4 text-sm text-on-surface">
          {upgradeNotice}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {billingQuery.isLoading ? (
            <div className="py-4 text-sm text-on-surface-variant">Loading plan usage...</div>
          ) : plan ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-on-surface capitalize">
                  {plan.plan_id} Plan
                </p>
                <p className="text-sm text-on-surface-variant mt-1">
                  {plan.used} / {plan.listing_limit} active listings · {plan.quote_allowance}{' '}
                  quotes/month
                </p>
              </div>
              <Badge>Active</Badge>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {(plan || quota) && (
        <QuotaMeter
          listings={
            plan ? { used: plan.used, limit: plan.listing_limit } : undefined
          }
          quotes={
            quota ? { used: quota.credits_used, limit: quota.quote_allowance } : undefined
          }
        />
      )}

      <div>
        <h2 className="text-title-lg mb-4">Available Tiers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-primary border-2">
            <CardHeader>
              <CardTitle className="text-title-md">Starter</CardTitle>
              <p className="text-on-surface-variant text-sm mt-2">RM 29/month</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-on-surface-variant">
                <li>15 active listings</li>
                <li>50 quotes/month</li>
                <li>Priority verification review</li>
              </ul>
              <Button
                className="w-full"
                onClick={() =>
                  setUpgradeNotice(
                    'Starter checkout is not enabled in this hackathon demo environment. Free tier limits remain enforced by the API.'
                  )
                }
              >
                Select Starter
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-title-md">Pro</CardTitle>
              <p className="text-on-surface-variant text-sm mt-2">RM 79/month</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-on-surface-variant">
                <li>Unlimited active listings</li>
                <li>500 quotes/month</li>
                <li>Agency team seats</li>
              </ul>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() =>
                  setUpgradeNotice(
                    'Pro checkout is not enabled in this hackathon demo environment. Free tier limits remain enforced by the API.'
                  )
                }
              >
                Select Pro
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
