'use client'

import Link from 'next/link'
import { SignIn } from '@clerk/nextjs'
import { AuthFrame } from '@/components/auth/AuthFrame'
import { useClerkEnabled } from '@/components/providers/Providers'
import { CLERK_ROUTES } from '@/lib/auth'

export default function SignInPage() {
  const clerkEnabled = useClerkEnabled()

  return (
    <AuthFrame
      title="Welcome back to RentAja."
      subtitle="Sign in to view your match bundles, contact verified agents, or manage listings."
    >
      {clerkEnabled ? (
        <SignIn
          routing="path"
          path={CLERK_ROUTES.signInUrl}
          signUpUrl={CLERK_ROUTES.signUpUrl}
          fallbackRedirectUrl={CLERK_ROUTES.signInFallbackRedirectUrl}
        />
      ) : (
        <div className="bg-surface-elevated border border-outline rounded-xl p-2xl shadow-card space-y-md">
          <h2 className="text-title-lg text-on-surface">Clerk keys not configured</h2>
          <p className="text-body-md text-on-surface-variant">
            Set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY in apps/web/.env.local to enable sign-in.
          </p>
          <div className="flex flex-wrap gap-md pt-sm">
            <Link
              href="/discover"
              className="inline-flex items-center justify-center min-h-[44px] px-xl rounded-lg bg-primary text-on-primary text-label-lg"
            >
              Browse rooms
            </Link>
            <Link
              href="/agent"
              className="inline-flex items-center justify-center min-h-[44px] px-xl rounded-lg bg-mint text-on-mint text-label-lg border border-outline"
            >
              Agent preview
            </Link>
          </div>
        </div>
      )}
    </AuthFrame>
  )
}
