'use client'

import Link from 'next/link'
import { SignUp } from '@clerk/nextjs'
import { AuthFrame } from '@/components/auth/AuthFrame'
import { useClerkEnabled } from '@/components/providers/Providers'
import { CLERK_ROUTES } from '@/lib/auth'

export default function SignUpPage() {
  const clerkEnabled = useClerkEnabled()

  return (
    <AuthFrame
      title="Create your RentAja account."
      subtitle="Set your student preferences or list verified rooms with transparent monthly pricing."
    >
      {clerkEnabled ? (
        <SignUp
          routing="path"
          path={CLERK_ROUTES.signUpUrl}
          signInUrl={CLERK_ROUTES.signInUrl}
          fallbackRedirectUrl={CLERK_ROUTES.signUpFallbackRedirectUrl}
        />
      ) : (
        <div className="bg-surface-elevated border border-outline rounded-xl p-2xl shadow-card space-y-md">
          <h2 className="text-title-lg text-on-surface">Clerk keys not configured</h2>
          <p className="text-body-md text-on-surface-variant">
            Set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY in apps/web/.env.local to enable registration.
          </p>
          <Link
            href="/discover"
            className="inline-flex items-center justify-center min-h-[44px] px-xl rounded-lg bg-primary text-on-primary text-label-lg"
          >
            Browse rooms
          </Link>
        </div>
      )}
    </AuthFrame>
  )
}
