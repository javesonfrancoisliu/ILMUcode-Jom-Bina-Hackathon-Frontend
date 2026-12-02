/**
 * Button Component - shadcn/ui with RentAja branding
 */

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-bg-main transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-brand-blue text-white hover:bg-brand-blue/90 active:bg-brand-blue/80',
        secondary: 'bg-bg-pale-blue text-brand-blue hover:bg-bg-pale-blue/80 active:bg-bg-pale-blue/60',
        destructive: 'bg-semantic-error text-white hover:bg-semantic-error/90 active:bg-semantic-error/80',
        outline: 'border border-border bg-white text-text-primary hover:bg-bg-main active:bg-bg-main',
        ghost: 'text-text-primary hover:bg-bg-main active:bg-bg-pale-blue',
        link: 'text-brand-blue underline-offset-4 hover:underline active:text-brand-teal',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3 text-xs',
        lg: 'h-11 rounded-md px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  isLoading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, disabled, children, ...props }, ref) => (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      disabled={isLoading || disabled}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.25" />
          <path
            fill="currentColor"
            d="M4 12a8 8 0 018-8v0a8 8 0 100 16v0a8 8 0 01-8-8"
            opacity="0.75"
          />
        </svg>
      )}
      {children}
    </button>
  )
)
Button.displayName = 'Button'

export { Button, buttonVariants }
