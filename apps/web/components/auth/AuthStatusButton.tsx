'use client'

import Link from 'next/link'
import { useClerk, useAuth } from '@clerk/nextjs'
import { type VariantProps } from 'class-variance-authority'
import { LogIn, LogOut } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { useClerkEnabled } from '@/components/providers/Providers'
import { CLERK_ROUTES } from '@/lib/auth'
import { cn } from '@/lib/cn'

type AuthButtonStyleProps = VariantProps<typeof buttonVariants> & {
  className?: string
}

function SignInLink({
  variant = 'ghost',
  size = 'sm',
  className = 'hidden sm:inline-flex',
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
  variant = 'ghost',
  size = 'sm',
  className = 'hidden sm:inline-flex',
}: AuthButtonStyleProps) {
  const { isSignedIn } = useAuth()
  const { signOut } = useClerk()

  if (isSignedIn) {
    return (
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => signOut({ redirectUrl: '/' })}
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
