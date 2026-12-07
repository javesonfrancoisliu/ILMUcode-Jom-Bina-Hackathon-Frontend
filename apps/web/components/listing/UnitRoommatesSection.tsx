'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowUpRight,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Globe2,
  LockKeyhole,
  Sparkles,
  UsersRound,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ApiError, api } from '@/lib/api'
import { type UserRole } from '@/lib/auth'
import { cn } from '@/lib/cn'
import { formatBreakdownLabel, formatSleepScheduleLabel } from '@/lib/labels'
import { qk } from '@/lib/queries'
import {
  GENDER_POLICY_LABELS,
  UnitRoommatesOutSchema,
  type GenderPolicy,
  type UnitRoommateOut,
  type UnitRoommatesOut,
} from '@/lib/schemas'
import { formatMoney } from '@/lib/utils'

const BAND_LABEL: Record<UnitRoommateOut['band'], string> = {
  strong: 'Strong',
  good: 'Good',
  stretch: 'Stretch',
}

const MISSING_FIELD_LABELS: Record<string, string> = {
  university: 'University or campus',
  budget: 'Monthly budget range',
  move_in_date: 'Preferred move-in date',
  lease_months: 'Lease duration',
}

function getInitials(firstName: string | null | undefined): string {
  const cleaned = (firstName || '').trim()
  if (!cleaned) {
    return 'S'
  }
  return cleaned.charAt(0).toUpperCase()
}

function scrollToInquiryPanel() {
  const el = document.getElementById('unit-inquiry-panel')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export function UnitRoommatesSection({
  unitId,
  unitTitle,
  genderPolicy,
  isSignedIn,
  isStudent,
  role,
}: {
  unitId: string
  unitTitle: string | null
  genderPolicy: GenderPolicy
  isSignedIn: boolean
  isStudent: boolean
  role: UserRole | null | undefined
}) {
  const [selectedRoommate, setSelectedRoommate] = useState<UnitRoommateOut | null>(null)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: qk.units.roommates(unitId),
    enabled: isStudent && Boolean(unitId),
    retry: false,
    queryFn: async () =>
      UnitRoommatesOutSchema.parse(
        await api<UnitRoommatesOut>(`/units/${encodeURIComponent(unitId)}/roommates`)
      ),
  })

  if (!isStudent) {
    return (
      <section
        id="unit-roommates"
        className="bg-surface-elevated border border-outline rounded-xl p-2xl space-y-md scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <div className="flex items-center gap-sm">
            <UsersRound className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-title-lg text-on-surface">
              Compatible roommates for this room
            </h2>
          </div>
          <Badge variant="secondary">{GENDER_POLICY_LABELS[genderPolicy]}</Badge>
        </div>

        <div className="rounded-lg bg-surface border border-outline p-md flex items-start gap-sm text-body-sm text-on-surface-variant">
          <LockKeyhole className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {isSignedIn && role && role !== 'student'
              ? 'Switch to a student account to view roommates matched to this listing.'
              : 'Sign in with a student account to see compatible students matched to this room\u2019s gender policy, budget, and shared interests.'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-md">
          {!isSignedIn && (
            <Link href="/sign-in" className={buttonVariants({ size: 'sm' })}>
              Sign in as student
            </Link>
          )}
          <Link
            href="/match"
            className="inline-flex items-center gap-xs text-label-md text-primary hover:underline"
          >
            Compare room bundles in Match Studio
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section
      id="unit-roommates"
      className="bg-surface-elevated border border-outline rounded-xl p-2xl space-y-lg scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-md">
        <div className="space-y-xs">
          <div className="flex flex-wrap items-center gap-sm">
            <UsersRound className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-title-lg text-on-surface">
              Compatible roommates for {unitTitle || 'this room'}
            </h2>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Ranked by room gender policy, budget overlap, schedule, and shared languages or hobbies.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-xs">
          <Badge variant="secondary">{GENDER_POLICY_LABELS[genderPolicy]}</Badge>
          {data?.profile_ready && (
            <Badge variant="outline" className="tabular-nums">
              {data.total_matches} compatible
            </Badge>
          )}
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md animate-pulse motion-reduce:animate-none">
          {[0, 1].map((slot) => (
            <div
              key={slot}
              className="h-44 rounded-xl bg-surface-variant border border-outline-variant"
            />
          ))}
        </div>
      )}

      {error && (
        <div
          className="rounded-lg bg-error-container text-on-error-container p-lg flex flex-wrap items-center justify-between gap-md"
          role="alert"
        >
          <div className="flex items-start gap-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-body-sm">
              {error instanceof ApiError
                ? error.body.message
                : 'Unable to load compatible roommates right now.'}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      {data && !data.profile_ready && (
        <div className="rounded-xl bg-surface border border-outline p-lg space-y-md">
          <div className="space-y-xs">
            <p className="text-title-md text-on-surface">
              Complete your student profile to unlock roommate matches
            </p>
            <p className="text-body-sm text-on-surface-variant">
              Add your remaining preferences so we can rank compatible roommates for this room:
            </p>
          </div>
          {data.missing_fields.length > 0 && (
            <div className="flex flex-wrap gap-xs">
              {data.missing_fields.map((field) => (
                <span
                  key={field}
                  className="px-sm py-xs rounded-full bg-surface-elevated border border-outline text-label-sm text-on-surface"
                >
                  {MISSING_FIELD_LABELS[field] ?? field}
                </span>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-md">
            <Link href="/onboarding/student" className={buttonVariants({ size: 'sm' })}>
              Complete student profile
            </Link>
            <Link
              href="/match"
              className="inline-flex items-center gap-xs text-label-md text-primary hover:underline"
            >
              Compare room bundles in Match Studio
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {data && data.profile_ready && data.roommates.length === 0 && (
        <div className="rounded-xl bg-surface border border-outline p-lg space-y-md">
          <p className="text-title-md text-on-surface">
            No compatible roommates matched right now
          </p>
          <p className="text-body-sm text-on-surface-variant">
            No matchable student profiles currently fit this room&apos;s{' '}
            {GENDER_POLICY_LABELS[genderPolicy].toLowerCase()} policy and your preferences.
          </p>
          <div className="flex flex-wrap items-center gap-md">
            <Link
              href="/onboarding/student"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Update roommate preferences
            </Link>
            <Link
              href="/match"
              className="inline-flex items-center gap-xs text-label-md text-primary hover:underline"
            >
              Compare room bundles in Match Studio
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {data && data.profile_ready && data.roommates.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            {data.roommates.map((roommate) => {
              const displayName = roommate.first_name || 'Student member'
              const extraLanguages = roommate.languages.filter(
                (lang) => !roommate.shared_languages.includes(lang)
              )
              const extraHobbies = roommate.hobbies.filter(
                (hobby) => !roommate.shared_hobbies.includes(hobby)
              )
              return (
                <button
                  key={roommate.student_id}
                  type="button"
                  onClick={() => setSelectedRoommate(roommate)}
                  className={cn(
                    'text-left rounded-xl bg-surface border border-outline p-lg space-y-md',
                    'hover:border-primary hover:bg-surface-elevated transition-all duration-150',
                    'active:scale-[0.985] motion-reduce:transform-none',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2'
                  )}
                >
                  <div className="flex items-start justify-between gap-sm">
                    <div className="flex items-center gap-sm min-w-0">
                      <span
                        className="w-9 h-9 rounded-full bg-mint text-primary flex items-center justify-center text-label-lg shrink-0"
                        aria-hidden="true"
                      >
                        {getInitials(roommate.first_name)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-title-md text-on-surface truncate">
                          {displayName}
                        </p>
                        <p className="text-body-sm text-on-surface-variant truncate">
                          {roommate.university}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-mint text-on-mint text-label-sm tabular-nums shrink-0">
                      <BadgeCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      {roommate.score}% {BAND_LABEL[roommate.band]}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-xs text-label-sm">
                    <Badge variant={roommate.same_university ? 'secondary' : 'outline'}>
                      {roommate.same_university ? 'Same campus' : 'Compatible area'}
                    </Badge>
                    {roommate.budget_fits_unit && (
                      <Badge variant="outline">Budget fits room</Badge>
                    )}
                    {roommate.nationality && (
                      <Badge variant="outline" className="gap-xs">
                        <Globe2 className="w-3 h-3" aria-hidden="true" />
                        {roommate.nationality}
                      </Badge>
                    )}
                  </div>

                  {roommate.match_reasons.length > 0 && (
                    <ul className="space-y-xs text-body-sm text-on-surface-variant">
                      {roommate.match_reasons.slice(0, 2).map((reason) => (
                        <li key={reason} className="flex items-start gap-xs">
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-primary shrink-0 mt-1"
                            aria-hidden="true"
                          />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {(roommate.shared_languages.length > 0 ||
                    roommate.shared_hobbies.length > 0 ||
                    extraLanguages.length > 0 ||
                    extraHobbies.length > 0) && (
                    <div className="flex flex-wrap gap-xs">
                      {roommate.shared_languages.slice(0, 2).map((lang) => (
                        <span
                          key={`sl-${lang}`}
                          className="px-sm py-0.5 rounded-full bg-mint text-on-mint text-label-sm"
                        >
                          {lang}
                        </span>
                      ))}
                      {roommate.shared_hobbies.slice(0, 2).map((hobby) => (
                        <span
                          key={`sh-${hobby}`}
                          className="px-sm py-0.5 rounded-full bg-mint text-on-mint text-label-sm"
                        >
                          {hobby}
                        </span>
                      ))}
                      {[...extraLanguages, ...extraHobbies].slice(0, 2).map((tag) => (
                        <span
                          key={`et-${tag}`}
                          className="px-sm py-0.5 rounded-full bg-surface-elevated border border-outline text-label-sm text-on-surface-variant"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-sm border-t border-outline-variant flex items-center justify-between text-label-sm text-on-surface-variant">
                    <span className="tabular-nums">
                      {formatMoney(roommate.budget_min_sen)} - {formatMoney(roommate.budget_max_sen)}
                    </span>
                    <span className="inline-flex items-center gap-xs text-primary">
                      View compatibility
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-sm pt-xs text-body-sm text-on-surface-variant">
            <span>
              First names and preferences only. Contact details stay private.
            </span>
            <Link
              href="/match"
              className="inline-flex items-center gap-xs text-label-md text-primary hover:underline"
            >
              Compare all room bundles in Match Studio
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </>
      )}

      <Dialog
        open={Boolean(selectedRoommate)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedRoommate(null)
          }
        }}
      >
        {selectedRoommate && (
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-sm pr-6">
                <DialogTitle>{selectedRoommate.first_name || 'Student member'}</DialogTitle>
                <Badge className="bg-mint text-on-mint border border-outline tabular-nums">
                  {selectedRoommate.score}% {BAND_LABEL[selectedRoommate.band]}
                </Badge>
              </div>
              <DialogDescription>
                {selectedRoommate.university}
                {selectedRoommate.nationality ? ` · ${selectedRoommate.nationality}` : ''}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-lg">
              <div className="grid grid-cols-2 gap-sm rounded-lg bg-surface border border-outline p-md text-body-sm">
                <div>
                  <p className="text-label-sm text-on-surface-variant">Monthly budget</p>
                  <p className="text-title-sm text-on-surface tabular-nums mt-0.5">
                    {formatMoney(selectedRoommate.budget_min_sen)} -{' '}
                    {formatMoney(selectedRoommate.budget_max_sen)}
                  </p>
                </div>
                <div>
                  <p className="text-label-sm text-on-surface-variant">Move-in & lease</p>
                  <p className="text-title-sm text-on-surface flex items-center gap-xs mt-0.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                    {selectedRoommate.move_in_date} · {selectedRoommate.lease_months}m
                  </p>
                </div>
              </div>

              {Object.keys(selectedRoommate.breakdown).length > 0 && (
                <div className="space-y-sm">
                  <p className="text-label-md text-on-surface flex items-center gap-xs">
                    <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
                    Compatibility breakdown
                  </p>
                  <div className="space-y-xs">
                    {Object.entries(selectedRoommate.breakdown).map(([key, value]) => (
                      <div key={key} className="space-y-1">
                        <div className="flex items-center justify-between text-label-sm">
                          <span className="text-on-surface-variant">
                            {formatBreakdownLabel(key)}
                          </span>
                          <span className="text-on-surface tabular-nums">{value}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-surface-variant overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
                            style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(selectedRoommate.languages.length > 0 ||
                selectedRoommate.hobbies.length > 0) && (
                <div className="space-y-sm">
                  {selectedRoommate.languages.length > 0 && (
                    <div className="space-y-xs">
                      <p className="text-label-sm text-on-surface-variant">Languages</p>
                      <div className="flex flex-wrap gap-xs">
                        {selectedRoommate.languages.map((lang) => {
                          const shared = selectedRoommate.shared_languages.includes(lang)
                          return (
                            <span
                              key={lang}
                              className={cn(
                                'px-sm py-0.5 rounded-full text-label-sm border',
                                shared
                                  ? 'bg-mint text-on-mint border-primary/30'
                                  : 'bg-surface border-outline text-on-surface-variant'
                              )}
                            >
                              {lang}
                              {shared ? ' · Shared' : ''}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  {selectedRoommate.hobbies.length > 0 && (
                    <div className="space-y-xs">
                      <p className="text-label-sm text-on-surface-variant">Hobbies & interests</p>
                      <div className="flex flex-wrap gap-xs">
                        {selectedRoommate.hobbies.map((hobby) => {
                          const shared = selectedRoommate.shared_hobbies.includes(hobby)
                          return (
                            <span
                              key={hobby}
                              className={cn(
                                'px-sm py-0.5 rounded-full text-label-sm border',
                                shared
                                  ? 'bg-mint text-on-mint border-primary/30'
                                  : 'bg-surface border-outline text-on-surface-variant'
                              )}
                            >
                              {hobby}
                              {shared ? ' · Shared' : ''}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {(selectedRoommate.sleep ||
                selectedRoommate.cleanliness != null ||
                selectedRoommate.smoking != null) && (
                <div className="flex flex-wrap gap-xs">
                  {selectedRoommate.sleep && (
                    <Badge variant="outline">
                      Sleep: {formatSleepScheduleLabel(selectedRoommate.sleep)}
                    </Badge>
                  )}
                  {selectedRoommate.cleanliness != null && (
                    <Badge variant="outline">
                      Cleanliness {selectedRoommate.cleanliness}/5
                    </Badge>
                  )}
                  {selectedRoommate.smoking != null && (
                    <Badge variant="outline">
                      {selectedRoommate.smoking ? 'Smoker' : 'Non-smoker'}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            <DialogFooter className="gap-sm">
              <Link
                href="/onboarding/student"
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                Edit my preferences
              </Link>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setSelectedRoommate(null)
                  scrollToInquiryPanel()
                }}
              >
                Ask agent about this room
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </section>
  )
}
