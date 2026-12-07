'use client'

import { ReactNode, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { AlertCircle } from 'lucide-react'
import { useClerkEnabled } from '@/components/providers/Providers'
import { Button } from '@/components/ui/button'
import { formatApiErrorMessage } from '@/lib/agent-helpers'
import { api } from '@/lib/api'
import { AUTH_ME_STALE_TIME_MS, isRoleAuthorized, resolveRoleHome, type UserRole } from '@/lib/auth'
import { qk } from '@/lib/queries'
import { MeOutSchema } from '@/lib/schemas'

export function RoleGate({
  allowedRole,
  children,
}: {
  allowedRole: UserRole
  children: ReactNode
}) {
  const router = useRouter()
  const clerkEnabled = useClerkEnabled()

  const meQuery = useQuery({
    queryKey: qk.auth.me(),
    enabled: clerkEnabled,
    staleTime: AUTH_ME_STALE_TIME_MS,
    queryFn: async () => MeOutSchema.parse(await api<unknown>('/me')),
    retry: false,
  })

  const currentRole = meQuery.data?.role
  const accountActive = !meQuery.data?.status || meQuery.data.status === 'active'
  const authorized =
    !clerkEnabled || (accountActive && isRoleAuthorized(currentRole, allowedRole))

  useEffect(() => {
    if (
      clerkEnabled &&
      accountActive &&
      currentRole &&
      !isRoleAuthorized(currentRole, allowedRole)
    ) {
      router.replace(resolveRoleHome(currentRole))
    }
  }, [accountActive, allowedRole, clerkEnabled, currentRole, router])

  if (!clerkEnabled) {
    return <>{children}</>
  }

  if (meQuery.isPending) {
    return (
      <div
        aria-busy="true"
        aria-live="polite"
        className="bg-surface-elevated border border-outline rounded-xl p-2xl space-y-lg animate-pulse"
      >
        <div className="h-6 w-48 bg-surface-variant rounded" />
        <div className="h-4 w-72 bg-surface-variant rounded" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
          <div className="h-24 bg-surface-variant rounded-lg" />
          <div className="h-24 bg-surface-variant rounded-lg" />
          <div className="h-24 bg-surface-variant rounded-lg" />
        </div>
      </div>
    )
  }

  if (meQuery.error) {
    return (
      <div
        role="alert"
        className="bg-error-container border border-error/30 rounded-xl p-xl flex flex-col sm:flex-row sm:items-center justify-between gap-md text-on-error-container"
      >
        <div className="flex items-start gap-md">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-xs">
            <p className="text-title-md">Unable to verify account permissions</p>
            <p className="text-body-sm">{formatApiErrorMessage(meQuery.error)}</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => void meQuery.refetch()}>
          Retry
        </Button>
      </div>
    )
  }

  if (!authorized) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-surface-elevated border border-outline rounded-xl p-2xl text-center space-y-xs"
      >
        <p className="text-title-md text-on-surface">Redirecting to your workspace</p>
        <p className="text-body-sm text-on-surface-variant">
          Your account does not have access to this section.
        </p>
      </div>
    )
  }

  return <>{children}</>
}
