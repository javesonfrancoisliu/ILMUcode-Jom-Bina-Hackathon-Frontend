import { cn } from '@/lib/cn'

export type ListingStatus = 'draft' | 'published' | 'paused' | 'rented' | 'archived'

// Fill + text + dot per status, so each one reads differently at a glance
const STYLES: Record<ListingStatus, { label: string; pill: string; dot: string }> = {
  published: { label: 'Published', pill: 'bg-mint text-primary border-transparent', dot: 'bg-primary' },
  draft: { label: 'Draft', pill: 'bg-surface-elevated text-on-surface-variant border-outline border-dashed', dot: 'border border-on-surface-variant bg-transparent' },
  paused: { label: 'Paused', pill: 'bg-warning-container text-on-warning-container border-transparent', dot: 'bg-warning-accent' },
  rented: { label: 'Rented', pill: 'bg-charcoal text-on-charcoal border-transparent', dot: 'bg-coral' },
  archived: { label: 'Archived', pill: 'bg-surface-variant text-on-surface-variant border-transparent', dot: 'bg-on-surface-variant/50' },
}

export function StatusBadge({ status, className }: { status: ListingStatus; className?: string }) {
  const s = STYLES[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-sm rounded-full border px-md py-xs text-label-md whitespace-nowrap',
        s.pill,
        className
      )}
    >
      <span className={cn('w-2 h-2 rounded-full shrink-0', s.dot)} aria-hidden="true" />
      {s.label}
    </span>
  )
}
