'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, ArrowRight, Building2, GraduationCap, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ApiError, api } from '@/lib/api'
import { formatApiErrorMessage } from '@/lib/agent-helpers'
import { qk } from '@/lib/queries'
import { MeOutSchema, RoleSelectSchema, type RoleSelect } from '@/lib/schemas'

const ROLE_OPTIONS: Array<{
  role: RoleSelect['role']
  title: string
  description: string
  cta: string
  nextPath: string
  icon: typeof GraduationCap
}> = [
  {
    role: 'student',
    title: 'Student looking for a room',
    description: 'Set your campus, budget, and habits to get ranked room and roommate matches.',
    cta: 'Continue as student',
    nextPath: '/onboarding/student',
    icon: GraduationCap,
  },
  {
    role: 'agent',
    title: 'Property agent',
    description: 'Verify your REN number, publish room listings, and reply to student inquiries.',
    cta: 'Continue as agent',
    nextPath: '/agent/profile',
    icon: Building2,
  },
]

export default function OnboardingRolePage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const meQuery = useQuery({
    queryKey: qk.auth.me(),
    queryFn: async () => MeOutSchema.parse(await api<unknown>('/me')),
  })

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
      queryClient.setQueryData(qk.auth.me(), updated)
      const target = updated.role === 'agent' ? '/agent/profile' : '/onboarding/student'
      router.push(target)
    },
  })

  const error = roleMutation.error || meQuery.error
  const apiError = error instanceof ApiError ? error : null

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
            href="/admin"
            className="inline-flex items-center justify-center gap-xs min-h-[44px] px-xl rounded-lg bg-primary text-on-primary text-label-lg shrink-0"
          >
            Open Admin Console
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="bg-error-container border border-error/30 rounded-xl p-xl flex items-start gap-md text-on-error-container"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-xs">
            <p className="text-title-md">Unable to save role</p>
            <p className="text-body-sm">
              {apiError ? formatApiErrorMessage(apiError) : 'Please check your connection and try again.'}
            </p>
          </div>
        </div>
      )}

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
                disabled={roleMutation.isPending || meQuery.data?.role === 'admin'}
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
    </div>
  )
}
