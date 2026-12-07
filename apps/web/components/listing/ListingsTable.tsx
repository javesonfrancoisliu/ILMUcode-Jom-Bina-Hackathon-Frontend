'use client'

import Link from 'next/link'
import {
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  MoreVertical,
  Pencil,
  PlayCircle,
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

export interface AgentListingRow {
  id: string
  name: string
  area: string
  rent_sen: number
  status: ListingStatus
  photos_count: number
  inquiries_count: number
}

interface ListingsTableProps {
  listings?: AgentListingRow[]
  isLoading?: boolean
  publishingId?: string | null
  onPublish?: (id: string) => void
  onEdit?: (id: string) => void
}

function Header() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>Unit</TableHead>
        <TableHead>Rent</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Photos</TableHead>
        <TableHead className="text-right">Inquiries</TableHead>
        <TableHead className="w-12">
          <span className="sr-only">Actions</span>
        </TableHead>
      </TableRow>
    </TableHeader>
  )
}

export function ListingsTable({
  listings = [],
  isLoading = false,
  publishingId = null,
  onPublish,
  onEdit,
}: ListingsTableProps) {
  if (isLoading) {
    return (
      <Table>
        <Header />
        <TableBody>
          {Array.from({ length: 3 }).map((_, i) => (
            <TableRow key={i} className="animate-pulse">
              {['w-36', 'w-20', 'w-20', 'w-16', 'w-8', 'w-4'].map((w, colIdx) => (
                <TableCell key={`${i}-${colIdx}`}>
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
        <p className="text-body-md text-on-surface-variant">No listings match this filter yet</p>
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
            <TableRow
              key={listing.id}
              className={cn(listing.status === 'archived' && 'opacity-70')}
            >
              <TableCell>
                <div className="font-medium text-on-surface">{listing.name}</div>
                <div className="text-xs text-on-surface-variant">{listing.area}</div>
              </TableCell>
              <TableCell className="tabular-nums">{formatMoney(listing.rent_sen)}</TableCell>
              <TableCell>
                <StatusBadge status={listing.status} />
              </TableCell>
              <TableCell>
                <span
                  className={cn(
                    'text-xs font-medium tabular-nums',
                    listing.photos_count >= 1 ? 'text-primary' : 'text-warning'
                  )}
                >
                  {listing.photos_count} / 1 min
                </span>
              </TableCell>
              <TableCell className="text-right tabular-nums">{listing.inquiries_count}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={publishingId === listing.id}
                      aria-label={`Actions for ${listing.name}`}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="min-w-[210px] p-xs rounded-lg shadow-card"
                  >
                    {listing.status === 'draft' && onPublish && (
                      <DropdownMenuItem
                        onSelect={() => onPublish(listing.id)}
                        className="gap-sm px-md py-sm text-primary focus:text-primary"
                      >
                        <PlayCircle className="h-4 w-4" aria-hidden="true" />
                        Publish listing
                      </DropdownMenuItem>
                    )}
                    {onEdit && (
                      <DropdownMenuItem
                        onSelect={() => onEdit(listing.id)}
                        className="gap-sm px-md py-sm"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Edit details & photos
                      </DropdownMenuItem>
                    )}
                    {listing.status === 'published' && (
                      <DropdownMenuItem asChild className="gap-sm px-md py-sm">
                        <Link href={`/units/${listing.id}`}>
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                          View public listing
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {listing.status === 'published' && !onPublish && (
                      <DropdownMenuItem disabled className="gap-sm px-md py-sm">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Published
                      </DropdownMenuItem>
                    )}
                    {listing.inquiries_count > 0 && (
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
