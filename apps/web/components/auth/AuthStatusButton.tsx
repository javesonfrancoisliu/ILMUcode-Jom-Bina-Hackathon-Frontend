'use client'

import { type ReactNode } from 'react'
import Link from 'next/link'
import { useClerk, useAuth } from '@clerk/nextjs'
import { type VariantProps } from 'class-variance-authority'
import { LogIn, LogOut } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { useClerkEnabled } from '@/components/providers/Providers'
import { CLERK_ROUTES, resolveGetStartedHref } from '@/lib/auth'
import { cn } from '@/lib/cn'

type AuthButtonStyleProps = VariantProps<typeof buttonVariants> & {
  className?: string
}

const DEFAULT_AUTH_BUTTON_PROPS: Required<Pick<AuthButtonStyleProps, 'variant' | 'size' | 'className'>> = {
  variant: 'ghost',
  size: 'sm',
  className: 'hidden sm:inline-flex',
}

function SignInLink({
  variant = DEFAULT_AUTH_BUTTON_PROPS.variant,
  size = DEFAULT_AUTH_BUTTON_PROPS.size,
  className = DEFAULT_AUTH_BUTTON_PROPS.className,
}: AuthButtonStyleProps) {
  return (
    <Link
      href={CLERK_ROUTES.signInUrl}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      <LogIn className="w-4 h-4 mr-sm" />
      Sign in
    </Link>
  )
}

function ClerkAuthButton({
  variant = DEFAULT_AUTH_BUTTON_PROPS.variant,
  size = DEFAULT_AUTH_BUTTON_PROPS.size,
  className = DEFAULT_AUTH_BUTTON_PROPS.className,
}: AuthButtonStyleProps) {
  const { isSignedIn } = useAuth()
  const { signOut } = useClerk()

  const handleSignOut = async () => {
    try {
      await signOut({ redirectUrl: '/' })
    } catch {
      window.location.assign('/')
    }
  }

  if (isSignedIn) {
    return (
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => void handleSignOut()}
      >
        <LogOut className="w-4 h-4 mr-sm" />
        Sign out
      </Button>
    )
  }

  return <SignInLink variant={variant} size={size} className={className} />
}

export function AuthStatusButton(props: AuthButtonStyleProps) {
  const clerkEnabled = useClerkEnabled()
  return clerkEnabled ? <ClerkAuthButton {...props} /> : <SignInLink {...props} />
}

function ClerkGetStartedLink({ className, children }: { className?: string; children: ReactNode }) {
  const { isSignedIn } = useAuth()
  return (
    <Link href={resolveGetStartedHref(isSignedIn)} className={className}>
      {children}
    </Link>
  )
}

export function GetStartedLink({ className, children }: { className?: string; children: ReactNode }) {
  const clerkEnabled = useClerkEnabled()
  return clerkEnabled ? (
    <ClerkGetStartedLink className={className}>{children}</ClerkGetStartedLink>
  ) : (
    <Link href={resolveGetStartedHref(false)} className={className}>
      {children}
    </Link>
  )
}
