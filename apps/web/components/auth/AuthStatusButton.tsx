'use client'

import Link from 'next/link'
import { useClerk, useAuth } from '@clerk/nextjs'
import { LogIn, LogOut } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { useClerkEnabled } from '@/components/providers/Providers'
import { cn } from '@/lib/cn'

function SignInLink() {
  return (
    <Link
      href="/sign-in"
      className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'hidden sm:inline-flex')}
    >
      <LogIn className="w-4 h-4 mr-sm" />
      Sign in
    </Link>
  )
}

function ClerkAuthButton() {
  const { isSignedIn } = useAuth()
  const { signOut } = useClerk()

  if (isSignedIn) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="hidden sm:inline-flex"
        onClick={() => signOut({ redirectUrl: '/' })}
      >
        <LogOut className="w-4 h-4 mr-sm" />
        Sign out
      </Button>
    )
  }

  return <SignInLink />
}

export function AuthStatusButton() {
  const clerkEnabled = useClerkEnabled()
  return clerkEnabled ? <ClerkAuthButton /> : <SignInLink />
}
