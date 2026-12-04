/**
 * Agent Dashboard
 */

import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatCards } from '@/components/agent/StatCards'
import { InquiryList } from '@/components/agent/InquiryList'
import { ViewsChart } from '@/components/agent/ViewsChart'
import { getMockViews, sumViews } from '@/lib/analytics'

export default function AgentDashboard() {
  // Views card shows the same last-30-days total as the chart's default range
  const views30d = getMockViews('30d').units.reduce((s, u) => s + sumViews(u.points), 0)

  const mockStats = {
    views: views30d,
    inquiries: 24,
    quotes: 8,
    contacts: 12,
  }

  return (
    <div className="space-y-2xl">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-lg">
        <div>
          <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-surface">Dashboard</h1>
          <p className="text-body-md text-on-surface-variant mt-xs">Welcome back, Faizal Properties</p>
        </div>
        <Link href="/agent/listings/new">
          <Button>New Listing</Button>
        </Link>
      </div>

      {/* Stats */}
      <StatCards stats={mockStats} />

      {/* Views over time */}
      <ViewsChart />

      {/* Recent Inquiries */}
      <Card className="p-2xl">
        <div className="flex justify-between items-center mb-lg">
          <h2 className="text-headline-sm text-on-surface">Recent Inquiries</h2>
          <Link href="/agent/inquiries" className="text-label-lg text-primary hover:underline">
            View all →
          </Link>
        </div>
        <InquiryList />
      </Card>

      {/* Contact Requests */}
      <Card className="p-2xl">
        <div className="flex justify-between items-center mb-lg">
          <h2 className="text-headline-sm text-on-surface">Contact Requests</h2>
          <Link href="/agent/contact-requests" className="text-label-lg text-primary hover:underline">
            View all →
          </Link>
        </div>
        <div className="text-center py-2xl text-body-md text-on-surface-variant">
          <p>No new contact requests</p>
        </div>
      </Card>
    </div>
  )
}
