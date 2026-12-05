'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import type { AgentVerificationOut } from '@/lib/schemas'
import { formatDate } from '@/lib/utils'

interface VerificationTableProps {
  verifications?: AgentVerificationOut[]
  isLoading?: boolean
  updatingUserId?: string | null
  onDecision?: (userId: string, approved: boolean, note?: string) => void
}

export function VerificationTable({
  verifications = [],
  isLoading = false,
  updatingUserId = null,
  onDecision,
}: VerificationTableProps) {
  const [rejectTarget, setRejectTarget] = useState<AgentVerificationOut | null>(null)
  const [rejectNote, setRejectNote] = useState('')

  const confirmReject = () => {
    if (!rejectTarget || !onDecision) return
    onDecision(rejectTarget.user_id, false, rejectNote.trim() || undefined)
    setRejectTarget(null)
    setRejectNote('')
  }

  if (isLoading) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Agent</TableHead>
            <TableHead>Agency</TableHead>
            <TableHead>REN</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 3 }).map((_, i) => (
            <TableRow key={i} className="animate-pulse">
              <TableCell><div className="h-4 w-32 bg-surface-variant rounded" /></TableCell>
              <TableCell><div className="h-4 w-28 bg-surface-variant rounded" /></TableCell>
              <TableCell><div className="h-4 w-20 bg-surface-variant rounded" /></TableCell>
              <TableCell><div className="h-4 w-20 bg-surface-variant rounded" /></TableCell>
              <TableCell><div className="h-4 w-24 bg-surface-variant rounded float-right" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
  }

  if (verifications.length === 0) {
    return (
      <div className="text-center py-12 rounded-xl border border-dashed border-outline">
        <p className="text-on-surface-variant">No agent verification records match this filter</p>
      </div>
    )
  }

  return (
    <>
      <div className="border border-outline rounded-lg overflow-hidden bg-surface-elevated">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Agent</TableHead>
              <TableHead>Agency</TableHead>
              <TableHead>REN</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {verifications.map((item) => {
              const isVerified = Boolean(item.verified_at)
              const busy = updatingUserId === item.user_id

              return (
                <TableRow key={item.user_id}>
                  <TableCell>
                    <div className="font-medium text-on-surface">
                      {item.display_name || item.email}
                    </div>
                    <div className="text-xs text-on-surface-variant">{item.email}</div>
                  </TableCell>
                  <TableCell>{item.agency_name || 'Unlisted'}</TableCell>
                  <TableCell className="font-mono">{item.ren_number || 'None'}</TableCell>
                  <TableCell>
                    {isVerified && item.verified_at ? (
                      <div className="space-y-1">
                        <Badge variant="success">Verified</Badge>
                        <div className="text-xs text-on-surface-variant">
                          {formatDate(item.verified_at)}
                        </div>
                      </div>
                    ) : (
                      <Badge variant="warning">Pending</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      {!isVerified && onDecision && (
                        <Button
                          size="sm"
                          disabled={busy}
                          isLoading={busy}
                          onClick={() => onDecision(item.user_id, true)}
                        >
                          Approve
                        </Button>
                      )}
                      {onDecision && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => {
                            setRejectTarget(item)
                            setRejectNote('')
                          }}
                        >
                          {isVerified ? 'Revoke' : 'Reject'}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={rejectTarget !== null} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {rejectTarget?.verified_at ? 'Revoke Verification' : 'Reject Verification'}
            </DialogTitle>
            <DialogDescription>
              Optional audit note for{' '}
              {rejectTarget?.display_name || rejectTarget?.email}.
            </DialogDescription>
          </DialogHeader>
          <div>
            <Label htmlFor="reject-note">Audit Note (optional)</Label>
            <Textarea
              id="reject-note"
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="e.g., REN number could not be verified"
              rows={3}
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmReject}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
