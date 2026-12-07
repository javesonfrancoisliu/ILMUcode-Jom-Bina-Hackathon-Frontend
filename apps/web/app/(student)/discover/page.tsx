'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useInfiniteQuery } from '@tanstack/react-query'
import { AlertCircle, Search, SlidersHorizontal, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { UnitCard } from '@/components/listing/UnitCard'
import { ApiError, api } from '@/lib/api'
import { qk } from '@/lib/queries'
import { GENDER_POLICY_LABELS, PublicUnitsPageSchema, type PublicUnitsPage } from '@/lib/schemas'

const CAMPUS_AREAS = ['Bandar Sunway', 'Subang Jaya', 'Bangsar South', 'Bangi']

interface FilterState {
  area: string
  maxRentRm: string
  genderPolicy: string
  availableBefore: string
}

const INITIAL_FILTERS: FilterState = {
  area: '',
  maxRentRm: '',
  genderPolicy: '',
  availableBefore: '',
}

function buildUnitsPath(filters: FilterState, cursor: string | null): string {
  const params = new URLSearchParams()
  if (filters.area.trim()) params.set('area', filters.area.trim())
  const maxRm = Number(filters.maxRentRm)
  if (Number.isFinite(maxRm) && maxRm > 0) {
    params.set('max_rent_sen', String(Math.round(maxRm * 100)))
  }
  if (filters.genderPolicy) params.set('gender_policy', filters.genderPolicy)
  if (filters.availableBefore) params.set('available_before', filters.availableBefore)
  params.set('limit', '12')
  if (cursor) params.set('cursor', cursor)
  return `/units?${params.toString()}`
}

export default function DiscoverPage() {
  const [draft, setDraft] = useState<FilterState>(INITIAL_FILTERS)
  const [applied, setApplied] = useState<FilterState>(INITIAL_FILTERS)

  const queryParams = {
    area: applied.area || undefined,
    maxRentRm: applied.maxRentRm || undefined,
    genderPolicy: applied.genderPolicy || undefined,
    availableBefore: applied.availableBefore || undefined,
  }

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
    refetch,
  } = useInfiniteQuery({
    queryKey: qk.units.all(queryParams),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const payload = await api<PublicUnitsPage>(buildUnitsPath(applied, pageParam))
      return PublicUnitsPageSchema.parse(payload)
    },
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  })

  const units = data?.pages.flatMap((page) => page.data) ?? []

  function clearFilters() {
    setDraft(INITIAL_FILTERS)
    setApplied(INITIAL_FILTERS)
  }

  const apiError = error instanceof ApiError ? error : null

  return (
    <div className="space-y-2xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-lg">
        <div>
          <h1 className="font-display text-headline-lg text-on-surface">Discover Rooms</h1>
          <p className="text-body-md text-on-surface-variant mt-xs">
            Browse verified student accommodations with transparent monthly Ringgit pricing.
          </p>
        </div>
        <Link
          href="/match"
          className="inline-flex items-center gap-sm px-xl py-md rounded-lg bg-primary text-on-primary text-label-lg hover:opacity-90 shrink-0"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          Open Match Studio
        </Link>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setApplied(draft)
        }}
        className="bg-surface-elevated border border-outline rounded-xl p-xl shadow-card space-y-lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-md items-end">
          <div className="space-y-xs lg:col-span-2">
            <label htmlFor="filter-area" className="text-label-md text-on-surface">
              Area or campus
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-3" />
              <Input
                id="filter-area"
                placeholder="e.g. Bandar Sunway, UM, Bangi"
                value={draft.area}
                onChange={(e) => setDraft((prev) => ({ ...prev, area: e.target.value }))}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-xs">
            <label htmlFor="filter-budget" className="text-label-md text-on-surface">
              Max rent (RM/mo)
            </label>
            <Input
              id="filter-budget"
              type="number"
              min={100}
              step={50}
              placeholder="e.g. 900"
              value={draft.maxRentRm}
              onChange={(e) => setDraft((prev) => ({ ...prev, maxRentRm: e.target.value }))}
            />
          </div>

          <div className="space-y-xs">
            <label htmlFor="filter-gender" className="text-label-md text-on-surface">
              Gender policy
            </label>
            <select
              id="filter-gender"
              value={draft.genderPolicy}
              onChange={(e) => setDraft((prev) => ({ ...prev, genderPolicy: e.target.value }))}
              className="flex h-10 w-full rounded-md border border-outline bg-surface-elevated px-md py-sm text-body-md text-on-surface"
            >
              <option value="">All policies</option>
              {(Object.entries(GENDER_POLICY_LABELS) as [string, string][]).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-xs">
            <label htmlFor="filter-movein" className="text-label-md text-on-surface">
              Move-in before
            </label>
            <Input
              id="filter-movein"
              type="date"
              value={draft.availableBefore}
              onChange={(e) => setDraft((prev) => ({ ...prev, availableBefore: e.target.value }))}
            />
          </div>

          <div className="flex gap-sm">
            <Button type="submit" className="flex-1">
              <SlidersHorizontal className="w-4 h-4 mr-xs" />
              Filter
            </Button>
            <Button type="button" variant="outline" onClick={clearFilters}>
              Reset
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-sm pt-xs">
          <span className="text-label-sm text-on-surface-variant">Quick areas:</span>
          {CAMPUS_AREAS.map((area) => {
            const active = applied.area.toLowerCase() === area.toLowerCase()
            return (
              <button
                key={area}
                type="button"
                onClick={() => {
                  const next = { ...draft, area: active ? '' : area }
                  setDraft(next)
                  setApplied(next)
                }}
                className={`px-md py-xs rounded-full text-label-sm border transition-colors ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface text-on-surface border-outline hover:bg-surface-variant'
                }`}
              >
                {area}
              </button>
            )
          })}
        </div>
      </form>

      {error && (
        <div className="bg-error-container border border-error/30 rounded-xl p-xl flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <div className="flex items-start gap-md text-on-error-container">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-title-md">Unable to load rooms</p>
              <p className="text-body-sm">
                {apiError ? apiError.body.message : 'Check that the backend API is running.'}
                {apiError?.body.trace_id ? ` (Trace ID: ${apiError.body.trace_id})` : ''}
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2xl">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="bg-surface-elevated border border-outline rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-surface-variant" />
              <div className="p-xl space-y-md">
                <div className="h-5 bg-surface-variant rounded w-3/4" />
                <div className="h-4 bg-surface-variant rounded w-1/2" />
                <div className="h-4 bg-surface-variant rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : units.length === 0 && !error ? (
        <div className="bg-surface-elevated border border-outline rounded-xl p-4xl text-center space-y-md">
          <p className="text-title-lg text-on-surface">No published rooms match those filters</p>
          <p className="text-body-md text-on-surface-variant">
            Try widening your area or monthly budget cap.
          </p>
          <Button variant="secondary" onClick={clearFilters}>
            Clear all filters
          </Button>
        </div>
      ) : (
        <div className="space-y-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2xl">
            {units.map((unit) => (
              <UnitCard key={unit.id} unit={unit} />
            ))}
          </div>

          {hasNextPage && (
            <div className="flex justify-center">
              <Button
                variant="secondary"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
              >
                {isFetchingNextPage ? 'Loading more...' : 'Load more rooms'}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
