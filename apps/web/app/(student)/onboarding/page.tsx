'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, ArrowRight, Building2, GraduationCap, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { formatApiErrorMessage } from '@/lib/agent-helpers'
import {
  AUTH_ME_STALE_TIME_MS,
  formatUserRoleLabel,
  isRoleSelectionDisabled,
  resolveRoleDestination,
  resolveRoleHome,
  shouldHoldOnboardingGate,
} from '@/lib/auth'
import { qk } from '@/lib/queries'
import { MeOutSchema, RoleSelectSchema, type RoleSelect } from '@/lib/schemas'

const ROLE_OPTIONS: Array<{
  role: RoleSelect['role']
  title: string
  description: string
  cta: string
  icon: typeof GraduationCap
}> = [
  {
    role: 'student',
    title: 'Student looking for a room',
    description: 'Set your campus, budget, and habits to get ranked room and roommate matches.',
    cta: 'Continue as student',
    icon: GraduationCap,
  },
  {
    role: 'agent',
    title: 'Property agent',
    description: 'Verify your REN number, publish room listings, and reply to student inquiries.',
    cta: 'Continue as agent',
    icon: Building2,
  },
]

export default function OnboardingRolePage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const meQuery = useQuery({
    queryKey: qk.auth.me(),
    staleTime: AUTH_ME_STALE_TIME_MS,
    queryFn: async () => MeOutSchema.parse(await api<unknown>('/me')),
  })

  const roleLocked = Boolean(meQuery.data?.role_locked || meQuery.data?.role === 'admin')
  const holdGate = shouldHoldOnboardingGate({
    isMePending: meQuery.isPending,
    isMeError: meQuery.isError,
    role: meQuery.data?.role,
    roleLocked: meQuery.data?.role_locked,
  })

  useEffect(() => {
    if (meQuery.data && roleLocked) {
      router.replace(resolveRoleHome(meQuery.data.role))
    }
  }, [meQuery.data, roleLocked, router])

  const roleMutation = useMutation({
    mutationFn: async (selected: RoleSelect['role']) => {
      const body = RoleSelectSchema.parse({ role: selected })
      const data = await api<unknown>('/me/role', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      return MeOutSchema.parse(data)
    },
    onSuccess: (updated) => {
      queryClient.clear()
      queryClient.setQueryData(qk.auth.me(), updated)
      router.push(resolveRoleDestination(updated.role))
    },
  })

  const buttonsDisabled = isRoleSelectionDisabled({
    isMePending: meQuery.isPending,
    isMeError: meQuery.isError,
    currentRole: meQuery.data?.role,
    roleLocked: meQuery.data?.role_locked,
    isSaving: roleMutation.isPending,
  })

  if (holdGate) {
    return (
      <div
        className="max-w-3xl mx-auto space-y-2xl py-xl animate-pulse motion-reduce:animate-none"
        aria-busy="true"
        aria-live="polite"
      >
        <div className="space-y-sm">
          <div className="h-4 w-32 bg-surface-variant rounded" />
          <div className="h-10 w-72 bg-surface-variant rounded" />
          <div className="h-5 w-96 max-w-full bg-surface-variant rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
          <div className="h-52 rounded-xl bg-surface-variant border border-outline-variant" />
          <div className="h-52 rounded-xl bg-surface-variant border border-outline-variant" />
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-2xl py-xl">
      <div className="space-y-sm">
        <p className="text-label-md text-primary uppercase tracking-wider">Account setup</p>
        <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
          How will you use Rent<em className="italic text-coral">Aja</em>?
        </h1>
        <p className="text-body-lg text-on-surface-variant">
          Choose your role to jump into the right setup workspace.
        </p>
      </div>

      {meQuery.data?.role === 'admin' && (
        <div className="bg-mint border border-outline rounded-xl p-xl flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <div className="flex items-center gap-md">
            <ShieldCheck className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
            <div>
              <p className="text-title-md text-on-surface">Admin access active</p>
              <p className="text-body-sm text-on-surface-variant">
                Your account has admin permissions for agent verification and moderation.
              </p>
            </div>
          </div>
          <Link
            href={resolveRoleDestination('admin')}
            className="inline-flex items-center justify-center gap-xs min-h-[44px] px-xl rounded-lg bg-primary text-on-primary text-label-lg shrink-0"
          >
            Open Admin Console
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      {meQuery.error && (
        <div
          role="alert"
          className="bg-error-container border border-error/30 rounded-xl p-xl flex flex-col sm:flex-row sm:items-center justify-between gap-md text-on-error-container"
        >
          <div className="flex items-start gap-md">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-xs">
              <p className="text-title-md">Unable to load account</p>
              <p className="text-body-sm">{formatApiErrorMessage(meQuery.error)}</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => void meQuery.refetch()}>
            Retry
          </Button>
        </div>
      )}

      {roleMutation.error && (
        <div
          role="alert"
          className="bg-error-container border border-error/30 rounded-xl p-xl flex items-start gap-md text-on-error-container"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-xs">
            <p className="text-title-md">Unable to save role</p>
            <p className="text-body-sm">{formatApiErrorMessage(roleMutation.error)}</p>
          </div>
        </div>
      )}

      {roleLocked && meQuery.data ? (
        <div className="bg-surface-elevated border border-outline rounded-xl p-2xl shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-lg">
          <div className="space-y-xs">
            <p className="text-title-lg text-on-surface">
              Signed in as {formatUserRoleLabel(meQuery.data.role)}
            </p>
            <p className="text-body-md text-on-surface-variant">
              Your account role is locked after setup to protect workspace permissions.
            </p>
          </div>
          <Link
            href={resolveRoleHome(meQuery.data.role)}
            className="inline-flex items-center justify-center gap-xs min-h-[44px] px-xl rounded-lg bg-primary text-on-primary text-label-lg shrink-0"
          >
            Continue to workspace
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : meQuery.isPending ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2xl" aria-busy="true">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="bg-surface-elevated border border-outline rounded-xl p-2xl space-y-lg animate-pulse"
            >
              <div className="w-12 h-12 rounded-lg bg-surface-variant" />
              <div className="space-y-sm">
                <div className="h-5 bg-surface-variant rounded w-3/4" />
                <div className="h-4 bg-surface-variant rounded w-full" />
                <div className="h-4 bg-surface-variant rounded w-5/6" />
              </div>
              <div className="h-10 bg-surface-variant rounded-lg w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2xl">
          {ROLE_OPTIONS.map(({ role, title, description, cta, icon: Icon }) => {
            const isCurrent = meQuery.data?.role === role
            const isPending = roleMutation.isPending && roleMutation.variables === role
            return (
              <div
                key={role}
                className={`bg-surface-elevated border rounded-xl p-2xl shadow-card flex flex-col justify-between gap-xl ${
                  isCurrent ? 'border-primary ring-1 ring-primary' : 'border-outline'
                }`}
              >
                <div className="space-y-md">
                  <div className="w-12 h-12 rounded-lg bg-mint flex items-center justify-center text-primary">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-xs">
                    <h2 className="text-title-lg text-on-surface">{title}</h2>
                    <p className="text-body-md text-on-surface-variant">{description}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  disabled={buttonsDisabled}
                  onClick={() => roleMutation.mutate(role)}
                  className="w-full"
                >
                  {isPending ? 'Saving...' : cta}
                  <ArrowRight className="w-4 h-4 ml-xs" aria-hidden="true" />
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
