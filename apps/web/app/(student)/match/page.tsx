'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useMutation, useQuery } from '@tanstack/react-query'
import { AlertCircle, Info, RefreshCw, Sparkles } from 'lucide-react'
import { RoleGate } from '@/components/auth/RoleGate'
import { Button } from '@/components/ui/button'
import { AgentTrace } from '@/components/match/AgentTrace'
import { BundleCard } from '@/components/match/BundleCard'
import { MatchChatPanel } from '@/components/match/MatchChatPanel'
import { ApiError, api } from '@/lib/api'
import { isActiveMatchStatus } from '@/lib/match-helpers'
import { qk } from '@/lib/queries'
import {
  MatchRunAcceptedSchema,
  MatchRunOutSchema,
  StudentProfileOutSchema,
  type MatchRunAccepted,
  type MatchRunOut,
  type StudentProfileOut,
} from '@/lib/schemas'
import { formatMoney } from '@/lib/utils'

function MatchStudioContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const urlRunId = searchParams.get('run')
  const [runId, setRunId] = useState<string | null>(urlRunId)
  const [startError, setStartError] = useState<string | null>(null)
  const autoStartedRef = useRef(false)

  useEffect(() => {
    setRunId(urlRunId)
  }, [urlRunId])

  const { data: profile } = useQuery({
    queryKey: qk.student.profile(),
    queryFn: async () =>
      StudentProfileOutSchema.parse(await api<StudentProfileOut>('/me/profile')),
    retry: false,
  })

  const startMutation = useMutation({
    mutationFn: async (forceRefresh: boolean) => {
      const payload = await api<MatchRunAccepted>('/matches/run', {
        method: 'POST',
        body: JSON.stringify({ force_refresh: forceRefresh }),
      })
      return MatchRunAcceptedSchema.parse(payload)
    },
    onSuccess: (accepted) => {
      setStartError(null)
      setRunId(accepted.run_id)
      router.replace(`/match?run=${encodeURIComponent(accepted.run_id)}`)
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        setStartError(err.body.message)
        return
      }
      setStartError('Unable to start a match run right now.')
    },
  })
  const triggerMatchRun = startMutation.mutate
  const isStartingMatchRun = startMutation.isPending

  useEffect(() => {
    if (urlRunId || runId || autoStartedRef.current || isStartingMatchRun) {
      return
    }
    if (
      profile?.university &&
      profile.budget_max != null &&
      profile.move_in_date &&
      profile.lease_months != null
    ) {
      autoStartedRef.current = true
      triggerMatchRun(false)
    }
  }, [isStartingMatchRun, profile, runId, triggerMatchRun, urlRunId])

  const {
    data: run,
    error: pollError,
    isLoading: isPollLoading,
    refetch,
  } = useQuery({
    queryKey: qk.match.runs(runId || ''),
    enabled: Boolean(runId),
    queryFn: async () => {
      const payload = await api<MatchRunOut>(
        `/matches/runs/${encodeURIComponent(runId || '')}`
      )
      return MatchRunOutSchema.parse(payload)
    },
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false
      return isActiveMatchStatus(query.state.data?.status) ? 1500 : false
    },
  })

  const pollApiError = pollError instanceof ApiError ? pollError : null

  return (
    <div className="space-y-2xl">
      <div className="flex flex-wrap items-center justify-between gap-md pb-md border-b border-outline">
        <div>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
            Your <em className="italic text-brand-red">match</em> studio
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Deterministic scoring first, explained in up to three ranked bundles.
          </p>
        </div>

        <div className="flex flex-wrap gap-sm">
          <Link
            href="/onboarding/student"
            className="inline-flex items-center px-lg py-sm rounded-lg bg-mint text-on-mint border border-outline text-label-lg hover:bg-mint-hover"
          >
            Edit preferences
          </Link>
          <Button
            type="button"
            isLoading={startMutation.isPending}
            onClick={() => startMutation.mutate(Boolean(runId))}
          >
            <RefreshCw className="w-4 h-4 mr-xs" />
            {runId ? 'Run again' : 'Find my matches'}
          </Button>
        </div>
      </div>

      {startError && (
        <div className="rounded-xl bg-error-container text-on-error-container p-lg flex items-start gap-sm" role="alert">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-body-md">{startError}</p>
        </div>
      )}

      {pollError && (
        <div className="rounded-xl bg-error-container text-on-error-container p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md" role="alert">
          <div>
            <p className="text-title-md">Unable to fetch match run</p>
            <p className="text-body-sm">
              {pollApiError ? pollApiError.body.message : 'Check your connection and retry.'}
            </p>
          </div>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      {!runId && (
        <section className="bg-surface-elevated border border-outline rounded-xl p-2xl sm:p-3xl shadow-card space-y-xl max-w-2xl mx-auto">
          <div className="space-y-xs">
            <h2 className="font-display text-headline-lg text-on-surface">
              Ready to compose your three bundles
            </h2>
            <p className="text-body-md text-on-surface-variant">
              We pair available rooms with compatible roommates matching your profile.
            </p>
          </div>

          {profile && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-md bg-surface rounded-lg p-lg border border-outline">
              <div>
                <p className="text-label-md text-on-surface-variant">University</p>
                <p className="text-title-md text-on-surface">
                  {profile.university || 'Not set'}
                </p>
              </div>
              <div>
                <p className="text-label-md text-on-surface-variant">Monthly budget</p>
                <p className="text-title-md text-on-surface tabular-nums">
                  {profile.budget_min != null && profile.budget_max != null
                    ? `${formatMoney(profile.budget_min)} - ${formatMoney(profile.budget_max)}`
                    : 'Not set'}
                </p>
              </div>
              <div>
                <p className="text-label-md text-on-surface-variant">Move-in date</p>
                <p className="text-title-md text-on-surface tabular-nums">
                  {profile.move_in_date || 'Not set'}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-md">
            <Button
              type="button"
              size="lg"
              isLoading={startMutation.isPending}
              onClick={() => startMutation.mutate(false)}
            >
              <Sparkles className="w-4 h-4 mr-sm" />
              Find my matches
            </Button>
            <Link
              href="/onboarding/student"
              className="inline-flex items-center justify-center min-h-[44px] px-xl rounded-lg bg-mint text-on-mint border border-outline text-label-lg"
            >
              Update preferences
            </Link>
          </div>
        </section>
      )}

      {runId && isPollLoading && !run && (
        <AgentTrace
          runId={runId}
          steps={[{ label: 'Loading match run status', state: 'running' }]}
        />
      )}

      {run && isActiveMatchStatus(run.status) && (
        <AgentTrace runId={run.run_id} steps={run.steps} />
      )}

      {run && run.status === 'needs_input' && (
        <section className="bg-warning-container text-on-warning-container border border-warning-accent rounded-xl p-2xl space-y-md max-w-2xl mx-auto">
          <div className="flex items-start gap-sm">
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-title-lg">Complete your student profile first</h2>
              <p className="text-body-md mt-xs">
                Please fill these required fields before running matching:
              </p>
              <ul className="list-disc pl-xl mt-sm text-body-sm">
                {run.missing_info.map((field) => (
                  <li key={field}>{field}</li>
                ))}
              </ul>
            </div>
          </div>
          <Link
            href="/onboarding/student"
            className="inline-flex items-center justify-center min-h-[44px] px-xl rounded-lg bg-primary text-on-primary text-label-lg"
          >
            Complete onboarding
          </Link>
        </section>
      )}

      {run && run.status === 'no_match' && (
        <section className="bg-surface-elevated border border-outline rounded-xl p-3xl space-y-md max-w-2xl mx-auto">
          <h2 className="font-display text-headline-lg text-on-surface">
            No eligible rooms matched those filters
          </h2>
          <p className="text-body-md text-on-surface-variant">
            Try raising your maximum monthly budget or adjusting move-in date and lease length.
          </p>
          <div className="flex flex-wrap gap-md">
            <Link
              href="/onboarding/student"
              className="inline-flex items-center justify-center min-h-[44px] px-xl rounded-lg bg-primary text-on-primary text-label-lg"
            >
              Adjust preferences
            </Link>
            <Link
              href="/discover"
              className="inline-flex items-center justify-center min-h-[44px] px-xl rounded-lg bg-mint text-on-mint border border-outline text-label-lg"
            >
              Browse all rooms
            </Link>
          </div>
        </section>
      )}

      {run && run.status === 'failed' && (
        <section className="bg-error-container text-on-error-container border border-error/30 rounded-xl p-2xl space-y-md max-w-2xl mx-auto" role="alert">
          <h2 className="text-title-lg">Match run failed</h2>
          <p className="text-body-md">{run.error || 'An unexpected error interrupted matching.'}</p>
          <Button
            type="button"
            variant="outline"
            isLoading={startMutation.isPending}
            onClick={() => startMutation.mutate(true)}
          >
            Retry match run
          </Button>
        </section>
      )}

      {run && run.status === 'complete' && (
        <div className="space-y-2xl">
          {run.fallback && (
            <div
              className="rounded-xl bg-warning-container text-on-warning-container border border-warning-accent p-lg flex items-center gap-md"
              role="status"
            >
              <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
              <p className="text-body-md">
                These matches were ranked using deterministic scoring rules while AI explanations were unavailable.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-2xl items-stretch">
            {run.bundles.map((bundle, idx) => (
              <BundleCard key={bundle.bundle_id} bundle={bundle} index={idx} />
            ))}
          </div>

          <MatchChatPanel key={run.run_id} runId={run.run_id} />
        </div>
      )}
    </div>
  )
}

export default function MatchStudioPage() {
  return (
    <RoleGate allowedRole="student">
      <Suspense
        fallback={
          <div className="bg-surface-elevated border border-outline rounded-xl p-3xl animate-pulse h-64" />
        }
      >
        <MatchStudioContent />
      </Suspense>
    </RoleGate>
  )
}
