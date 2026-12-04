/**
 * Admin Dashboard
 */

import { Card } from '@/components/ui/card'
import { VerificationTable } from '@/components/admin/VerificationTable'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Moderation and verification overview</p>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <p className="text-sm text-gray-600">Pending Verifications</p>
          <p className="text-3xl font-bold mt-2">12</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-gray-600">Active Agents</p>
          <p className="text-3xl font-bold mt-2">24</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-gray-600">Total Listings</p>
          <p className="text-3xl font-bold mt-2">145</p>
        </Card>
      </div>

      {/* Verifications */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Pending Verifications</h2>
          <Link href="/admin/verifications" className="text-primary text-sm font-medium">
            View all →
          </Link>
        </div>
        <VerificationTable />
      </Card>
    </div>
  )
}
