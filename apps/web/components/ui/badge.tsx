import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-brand-blue bg-brand-blue text-white hover:bg-brand-blue/80',
        secondary: 'border-bg-pale-blue bg-bg-pale-blue text-brand-blue hover:bg-bg-pale-blue/80',
        destructive: 'border-semantic-error bg-semantic-error text-white hover:bg-semantic-error/80',
        outline: 'border-border text-text-primary hover:bg-bg-main',
        success: 'border-semantic-success bg-semantic-success text-white hover:bg-semantic-success/80',
        warning: 'border-semantic-warning bg-semantic-warning text-white hover:bg-semantic-warning/80',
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
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
