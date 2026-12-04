/**
 * VerificationTable - Admin agent verification queue
 * P4 component
 */

'use client'

import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate } from '@/lib/utils'

interface Verification {
  id: string
  agent_name: string
  agency: string
  ren: string
  ssm?: string
  submitted_at: string
  status: 'pending' | 'approved' | 'rejected'
}

interface VerificationTableProps {
  verifications?: Verification[]
  isLoading?: boolean
  onApprove?: (id: string) => void
  onReject?: (id: string, reason: string) => void
}

export function VerificationTable({
  verifications = [],
  isLoading = false,
  onApprove,
  onReject,
}: VerificationTableProps) {
  const handleReject = (id: string) => {
    const reason = prompt('Rejection reason (optional):')
    if (reason !== null && onReject) {
      onReject(id, reason)
    }
  }

  if (isLoading) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Agent Name</TableHead>
            <TableHead>Agency</TableHead>
            <TableHead>REN</TableHead>
            <TableHead>SSM</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 3 }).map((_, i) => (
            <TableRow key={i} className="animate-pulse">
              <TableCell><div className="h-4 w-32 bg-surface-variant rounded" /></TableCell>
              <TableCell><div className="h-4 w-32 bg-surface-variant rounded" /></TableCell>
              <TableCell><div className="h-4 w-20 bg-surface-variant rounded" /></TableCell>
              <TableCell><div className="h-4 w-20 bg-surface-variant rounded" /></TableCell>
              <TableCell><div className="h-4 w-24 bg-surface-variant rounded" /></TableCell>
              <TableCell><div className="h-4 w-20 bg-surface-variant rounded float-right" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
  }

  if (verifications.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-on-surface-variant">No pending verifications</p>
      </div>
    )
  }

  return (
    <div className="border border-outline rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Agent Name</TableHead>
            <TableHead>Agency</TableHead>
            <TableHead>REN</TableHead>
            <TableHead>SSM</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {verifications.map((verification) => (
            <TableRow key={verification.id}>
              <TableCell className="font-medium">{verification.agent_name}</TableCell>
              <TableCell>{verification.agency}</TableCell>
              <TableCell className="font-mono">{verification.ren}</TableCell>
              <TableCell className="font-mono">{verification.ssm || '—'}</TableCell>
              <TableCell>{formatDate(verification.submitted_at)}</TableCell>
              <TableCell className="text-right">
                <div className="flex gap-2 justify-end">
                  <Button
                    size="sm"
                    onClick={() => onApprove?.(verification.id)}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleReject(verification.id)}
                  >
                    Reject
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
