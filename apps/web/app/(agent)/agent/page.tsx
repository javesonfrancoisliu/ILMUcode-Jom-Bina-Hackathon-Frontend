/**
 * Agent Dashboard
 */

import { Card } from '@/components/ui/card'
import { StatCards } from '@/components/agent/StatCards'
import { InquiryList } from '@/components/agent/InquiryList'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function AgentDashboard() {
  const mockStats = {
    views: 1250,
    inquiries: 24,
    quotes: 8,
    contacts: 12,
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back, Faizal Properties</p>
        </div>
        <Link href="/agent/listings/new">
          <Button>New Listing</Button>
        </Link>
      </div>

      {/* Stats */}
      <StatCards stats={mockStats} />

      {/* Recent Inquiries */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Recent Inquiries</h2>
          <Link href="/agent/inquiries" className="text-primary text-sm font-medium">
            View all →
          </Link>
        </div>
        <InquiryList />
      </Card>

      {/* Contact Requests */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Contact Requests</h2>
          <Link href="/agent/contact-requests" className="text-primary text-sm font-medium">
            View all →
          </Link>
        </div>
        <div className="text-center py-8 text-gray-500">
          <p>No new contact requests</p>
        </div>
      </Card>
    </div>
  )
}
