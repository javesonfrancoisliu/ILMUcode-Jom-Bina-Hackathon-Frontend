/**
 * ListingsTable - Display agent's listings
 * P4 component
 */

'use client'

import Link from 'next/link'
import {
  Archive,
  CheckCircle2,
  Home,
  MessageSquare,
  MoreVertical,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StatusBadge, type ListingStatus } from '@/components/listing/StatusBadge'
import { formatMoney } from '@/lib/utils'
import { cn } from '@/lib/cn'

export interface Listing {
  id: string
  name: string
  rent_sen: number
  status: ListingStatus
  inquiries_count?: number
}

interface ListingsTableProps {
  listings?: Listing[]
  isLoading?: boolean
  onStatusChange?: (id: string, status: ListingStatus) => void
}

interface StatusAction {
  label: string
  to: ListingStatus
  icon: LucideIcon
  danger?: boolean
}

// What an agent can do from each status (spec: no hard deletes, archive instead)
const ACTIONS: Record<ListingStatus, StatusAction[]> = {
  draft: [
    { label: 'Publish', to: 'published', icon: PlayCircle },
    { label: 'Archive', to: 'archived', icon: Archive, danger: true },
  ],
  published: [
    { label: 'Pause listing', to: 'paused', icon: PauseCircle },
    { label: 'Mark as rented', to: 'rented', icon: CheckCircle2 },
    { label: 'Archive', to: 'archived', icon: Archive, danger: true },
  ],
  paused: [
    { label: 'Resume listing', to: 'published', icon: PlayCircle },
    { label: 'Mark as rented', to: 'rented', icon: CheckCircle2 },
    { label: 'Archive', to: 'archived', icon: Archive, danger: true },
  ],
  rented: [
    { label: 'Relist room', to: 'published', icon: Home },
    { label: 'Archive', to: 'archived', icon: Archive, danger: true },
  ],
  archived: [{ label: 'Restore as draft', to: 'draft', icon: RotateCcw }],
}

function Header() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>Unit Name</TableHead>
        <TableHead>Rent</TableHead>
        <TableHead>Status</TableHead>
        <TableHead className="text-right">Inquiries</TableHead>
        <TableHead className="w-12">
          <span className="sr-only">Actions</span>
        </TableHead>
      </TableRow>
    </TableHeader>
  )
}

export function ListingsTable({ listings = [], isLoading = false, onStatusChange }: ListingsTableProps) {
  if (isLoading) {
    return (
      <Table>
        <Header />
        <TableBody>
          {Array.from({ length: 3 }).map((_, i) => (
            <TableRow key={i} className="animate-pulse">
              {['w-32', 'w-20', 'w-16', 'w-8', 'w-4'].map((w) => (
                <TableCell key={w}>
                  <div className={cn('h-4 rounded bg-surface-variant', w)} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
  }

  if (listings.length === 0) {
    return (
      <div className="text-center py-3xl rounded-xl border border-dashed border-outline bg-surface-elevated">
        <p className="text-body-md text-on-surface-variant">No listings here yet</p>
        <Link href="/agent/listings/new">
          <Button className="mt-lg">Create New Listing</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="border border-outline rounded-xl overflow-hidden bg-surface-elevated">
      <Table>
        <Header />
        <TableBody>
          {listings.map((listing) => (
            <TableRow key={listing.id} className={cn(listing.status === 'archived' && 'opacity-70')}>
              <TableCell className="font-medium">{listing.name}</TableCell>
              <TableCell className="tabular-nums">{formatMoney(listing.rent_sen)}</TableCell>
              <TableCell>
                <StatusBadge status={listing.status} />
              </TableCell>
              <TableCell className="text-right tabular-nums">{listing.inquiries_count || 0}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={`Actions for ${listing.name}`}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-[200px] p-xs rounded-lg shadow-card">
                    {ACTIONS[listing.status].map((action) => (
                      <DropdownMenuItem
                        key={action.to}
                        onSelect={() => onStatusChange?.(listing.id, action.to)}
                        className={cn(
                          'gap-sm px-md py-sm',
                          action.danger && 'text-error focus:text-error focus:bg-error-container'
                        )}
                      >
                        <action.icon className="h-4 w-4" aria-hidden="true" />
                        {action.label}
                      </DropdownMenuItem>
                    ))}
                    {!!listing.inquiries_count && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild className="gap-sm px-md py-sm">
                          <Link href="/agent/inquiries">
                            <MessageSquare className="h-4 w-4" aria-hidden="true" />
                            View inquiries ({listing.inquiries_count})
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
