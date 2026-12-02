/**
 * ListingsTable - Display agent's listings
 * P4 component
 */

'use client'

import Link from 'next/link'
import { MoreVertical } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatMoney } from '@/lib/utils'

interface ListingsTableProps {
  listings?: Array<{
    id: string
    name: string
    rent_sen: number
    status: 'draft' | 'published' | 'paused' | 'rented' | 'archived'
    inquiries_count?: number
  }>
  isLoading?: boolean
  onEdit?: (id: string) => void
  onPause?: (id: string) => void
  onArchive?: (id: string) => void
}

const statusColors = {
  draft: 'outline',
  published: 'default',
  paused: 'secondary',
  rented: 'outline',
  archived: 'outline',
} as const

export function ListingsTable({
  listings = [],
  isLoading = false,
  onEdit,
  onPause,
  onArchive,
}: ListingsTableProps) {
  if (isLoading) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Unit Name</TableHead>
            <TableHead>Rent</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Inquiries</TableHead>
            <TableHead className="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 3 }).map((_, i) => (
            <TableRow key={i} className="animate-pulse">
              <TableCell><div className="h-4 w-32 bg-bg-pale-blue rounded" /></TableCell>
              <TableCell><div className="h-4 w-20 bg-bg-pale-blue rounded" /></TableCell>
              <TableCell><div className="h-4 w-16 bg-bg-pale-blue rounded" /></TableCell>
              <TableCell><div className="h-4 w-8 bg-bg-pale-blue rounded" /></TableCell>
              <TableCell><div className="h-4 w-4 bg-bg-pale-blue rounded" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
  }

  if (listings.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-text-secondary">No listings yet</p>
        <Link href="/agent/listings/new">
          <Button className="mt-4">Create New Listing</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Unit Name</TableHead>
            <TableHead>Rent</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Inquiries</TableHead>
            <TableHead className="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {listings.map((listing) => (
            <TableRow key={listing.id}>
              <TableCell className="font-medium">{listing.name}</TableCell>
              <TableCell>{formatMoney(listing.rent_sen)}</TableCell>
              <TableCell>
                <Badge variant={statusColors[listing.status]}>
                  {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
                </Badge>
              </TableCell>
              <TableCell className="text-right">{listing.inquiries_count || 0}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {onEdit && (
                      <DropdownMenuItem onClick={() => onEdit(listing.id)}>
                        Edit
                      </DropdownMenuItem>
                    )}
                    {listing.status === 'published' && onPause && (
                      <DropdownMenuItem onClick={() => onPause(listing.id)}>
                        Pause
                      </DropdownMenuItem>
                    )}
                    {onArchive && (
                      <DropdownMenuItem onClick={() => onArchive(listing.id)}>
                        Archive
                      </DropdownMenuItem>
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
