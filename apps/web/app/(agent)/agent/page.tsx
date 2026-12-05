'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, Clock } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { StatCards } from '@/components/agent/StatCards'
import { InquiryList, type Inquiry } from '@/components/agent/InquiryList'
import { ViewsChart } from '@/components/agent/ViewsChart'
import { QuotaMeter } from '@/components/listing/QuotaMeter'
import { api } from '@/lib/api'
import { formatApiErrorMessage } from '@/lib/agent-helpers'
import { getMockViews, sumViews } from '@/lib/analytics'
import { qk } from '@/lib/queries'
import {
  AgentDashboardOutSchema,
  AgentInquiriesPageSchema,
  AgentProfileOutSchema,
  AgentQuotaOutSchema,
  ContactRequestsPageSchema,
} from '@/lib/schemas'
import { formatRelativeTime } from '@/lib/utils'

export default function AgentDashboard() {
  const router = useRouter()
  const views30d = getMockViews('30d').units.reduce((sum, u) => sum + sumViews(u.points), 0)

  const profileQuery = useQuery({
    queryKey: qk.agent.profile(),
    queryFn: async () => AgentProfileOutSchema.parse(await api<unknown>('/me/agent-profile')),
  })

  const dashboardQuery = useQuery({
    queryKey: qk.agent.dashboard(),
    queryFn: async () => AgentDashboardOutSchema.parse(await api<unknown>('/agent/dashboard')),
  })

  const quotaQuery = useQuery({
    queryKey: qk.agent.quota(),
    queryFn: async () => AgentQuotaOutSchema.parse(await api<unknown>('/agent/quota')),
  })

  const inquiriesQuery = useQuery({
    queryKey: qk.agent.inquiries(),
    queryFn: async () =>
      AgentInquiriesPageSchema.parse(await api<unknown>('/agent/inquiries?limit=50')),
  })

  const contactsQuery = useQuery({
    queryKey: qk.agent.contactRequests('all'),
    queryFn: async () =>
      ContactRequestsPageSchema.parse(await api<unknown>('/agent/contact-requests?limit=50')),
  })

  const firstError =
    profileQuery.error ||
    dashboardQuery.error ||
    quotaQuery.error ||
    inquiriesQuery.error ||
    contactsQuery.error

  const recentInquiries: Inquiry[] = (inquiriesQuery.data?.data || [])
    .slice(0, 3)
    .map((item) => ({
      id: item.inquiry_id,
      student_name: item.student_name || item.student_id,
      unit_name: item.unit_title || item.unit_id,
      message: item.message || `${item.intent} inquiry`,
      created_at: item.created_at,
      status: item.status === 'open' ? 'new' : item.status === 'quoted' ? 'responded' : 'closed',
    }))

  const recentContacts = (contactsQuery.data?.data || []).slice(0, 3)

  const stats = {
    views: views30d,
    inquiries: inquiriesQuery.data?.data.length ?? 0,
    quotes: quotaQuery.data?.credits_used ?? 0,
    contacts: contactsQuery.data?.data.length ?? 0,
  }

  return (
    <div className="space-y-2xl">
      <div className="flex flex-wrap justify-between items-center gap-lg">
        <div>
          <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-surface">
            Dashboard
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-xs">
            <p className="text-body-md text-on-surface-variant">
              {profileQuery.data?.agency_name ||
                profileQuery.data?.display_name ||
                'Agent Workspace'}
            </p>
            {profileQuery.data && (
              <Badge variant={profileQuery.data.verified_at ? 'success' : 'secondary'}>
                {profileQuery.data.verified_at ? (
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Pending verification
                  </span>
                )}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/agent/profile">
            <Button variant="outline">Edit Profile</Button>
          </Link>
          <Link href="/agent/listings/new">
            <Button>New Listing</Button>
          </Link>
        </div>
      </div>

      {firstError && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {formatApiErrorMessage(firstError)}
        </div>
      )}

      <StatCards
        stats={stats}
        isLoading={
          inquiriesQuery.isLoading || quotaQuery.isLoading || contactsQuery.isLoading
        }
      />

      {(dashboardQuery.data || quotaQuery.data) && (
        <QuotaMeter
          listings={
            dashboardQuery.data
              ? {
                  used: dashboardQuery.data.published_count,
                  limit: dashboardQuery.data.listing_limit,
                }
              : undefined
          }
          quotes={
            quotaQuery.data
              ? {
                  used: quotaQuery.data.credits_used,
                  limit: quotaQuery.data.quote_allowance,
                }
              : undefined
          }
          onUpgrade={() => router.push('/agent/billing')}
        />
      )}

      <div className="space-y-2">
        <ViewsChart />
        <p className="text-xs text-on-surface-variant">
          Sample 30-day listing views trend shown for layout preview.
        </p>
      </div>

      <Card className="p-2xl">
        <div className="flex justify-between items-center mb-lg">
          <h2 className="text-headline-sm text-on-surface">Recent Inquiries</h2>
          <Link href="/agent/inquiries" className="text-label-lg text-primary hover:underline">
            View all →
          </Link>
        </div>
        <InquiryList
          inquiries={recentInquiries}
          isLoading={inquiriesQuery.isLoading}
          onSelect={() => router.push('/agent/inquiries')}
        />
      </Card>

      <Card className="p-2xl">
        <div className="flex justify-between items-center mb-lg">
          <h2 className="text-headline-sm text-on-surface">Contact Requests</h2>
          <Link
            href="/agent/contact-requests"
            className="text-label-lg text-primary hover:underline"
          >
            View all →
          </Link>
        </div>
        {contactsQuery.isLoading ? (
          <div className="py-6 text-sm text-on-surface-variant">Loading contact requests...</div>
        ) : recentContacts.length === 0 ? (
          <div className="text-center py-2xl text-body-md text-on-surface-variant">
            <p>No contact requests yet</p>
          </div>
        ) : (
          <div className="divide-y divide-outline">
            {recentContacts.map((req) => (
              <div key={req.request_id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-on-surface">
                    {req.student_name || 'Student'} ({req.student_university || 'University'})
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    {req.unit_title || req.unit_id} · {formatRelativeTime(req.created_at)}
                  </p>
                </div>
                <Badge variant={req.status === 'new' ? 'default' : 'secondary'}>{req.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
