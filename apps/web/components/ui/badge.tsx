import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

const badgeVariants = cva(
  'inline-flex items-center gap-xs rounded-full border px-md py-xs text-label-md whitespace-nowrap transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-on-primary',
        secondary: 'border-transparent bg-mint text-on-mint',
        destructive: 'border-transparent bg-error-container text-on-error-container',
        outline: 'border-outline bg-surface-elevated text-on-surface-variant',
        success: 'border-transparent bg-mint text-primary',
        warning: 'border-transparent bg-warning-container text-on-warning-container',
        dark: 'border-transparent bg-charcoal text-on-charcoal',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
