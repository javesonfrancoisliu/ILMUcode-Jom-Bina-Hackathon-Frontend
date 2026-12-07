'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, ChevronDown, Search } from 'lucide-react'
import { api } from '@/lib/api'
import { formatApiErrorMessage } from '@/lib/agent-helpers'
import { qk } from '@/lib/queries'
import { UniversityListSchema, type UniversityOut } from '@/lib/schemas'
import {
  filterUniversities,
  formatUniversityType,
  matchesUniversityOption,
} from '@/lib/universities'

interface UniversityComboboxProps {
  id: string
  value: string
  onChange: (nextValue: string) => void
}

export function UniversityCombobox({ id, value, onChange }: UniversityComboboxProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()
  const [open, setOpen] = useState(false)
  const [typing, setTyping] = useState(false)
  const [query, setQuery] = useState(value)

  useEffect(() => {
    setQuery(value)
  }, [value])

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  const universitiesQuery = useQuery({
    queryKey: qk.universities.list(),
    staleTime: 10 * 60 * 1000,
    queryFn: async () => UniversityListSchema.parse(await api<unknown>('/universities')),
  })

  const universities: UniversityOut[] = useMemo(
    () => universitiesQuery.data ?? [],
    [universitiesQuery.data]
  )

  const filtered = useMemo(() => {
    const searchTerm = typing ? query : ''
    return filterUniversities(universities, searchTerm)
  }, [universities, query, typing])

  const trimmedQuery = query.trim()
  const canUseCustom =
    trimmedQuery.length > 0 && !matchesUniversityOption(universities, trimmedQuery)

  const selectOption = (selectedName: string) => {
    setQuery(selectedName)
    setTyping(false)
    onChange(selectedName)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search
          className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={query}
          placeholder={
            universitiesQuery.isPending
              ? 'Loading Malaysian universities...'
              : 'Search university or short name (e.g. UM, UKM, Sunway)'
          }
          onFocus={() => {
            setTyping(false)
            setOpen(true)
          }}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            const next = e.target.value
            setQuery(next)
            setTyping(true)
            onChange(next)
            setOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setTyping(false)
              setOpen(false)
            } else if (e.key === 'Enter' && open) {
              e.preventDefault()
              if (filtered.length > 0) {
                selectOption(filtered[0].name)
              } else if (trimmedQuery) {
                selectOption(trimmedQuery)
              }
            }
          }}
          className="flex h-11 w-full rounded-md border border-outline bg-surface-elevated pl-9 pr-9 text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
        <button
          type="button"
          aria-label="Toggle university list"
          onPointerDown={(e) => {
            e.preventDefault()
            setTyping(false)
            setOpen((prev) => !prev)
          }}
          className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface active:scale-95 transition-transform"
        >
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {universitiesQuery.error && (
        <div className="mt-xs flex items-center justify-between gap-sm text-body-sm text-error">
          <span>{formatApiErrorMessage(universitiesQuery.error)}</span>
          <button
            type="button"
            onClick={() => void universitiesQuery.refetch()}
            className="text-label-sm underline shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-outline bg-surface-elevated py-1 shadow-card"
        >
          {universitiesQuery.isPending && (
            <li className="px-md py-sm text-body-sm text-on-surface-variant">
              Loading universities...
            </li>
          )}

          {!universitiesQuery.isPending && filtered.length === 0 && !canUseCustom && (
            <li className="px-md py-sm text-body-sm text-on-surface-variant">
              Type any university or college name.
            </li>
          )}

          {filtered.map((item) => {
            const isSelected = value.trim().toLowerCase() === item.name.toLowerCase()
            return (
              <li key={item.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault()
                    selectOption(item.name)
                  }}
                  className={`w-full min-h-[44px] px-md py-xs text-left flex items-center justify-between gap-sm transition-colors active:scale-[0.99] ${
                    isSelected
                      ? 'bg-mint text-on-surface font-medium'
                      : 'text-on-surface hover:bg-surface'
                  }`}
                >
                  <span className="text-body-sm">
                    {item.name}
                    {item.short_name ? ` (${item.short_name})` : ''}
                  </span>
                  <span className="inline-flex items-center gap-xs shrink-0 text-label-sm text-on-surface-variant">
                    <span>{formatUniversityType(item.type)}</span>
                    {isSelected && <Check className="w-4 h-4 text-primary" aria-hidden="true" />}
                  </span>
                </button>
              </li>
            )
          })}

          {canUseCustom && (
            <li role="option" aria-selected={false}>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault()
                  selectOption(trimmedQuery)
                }}
                className="w-full min-h-[44px] px-md py-xs text-left flex items-center justify-between gap-sm border-t border-outline/60 text-body-sm text-primary hover:bg-surface active:scale-[0.99]"
              >
                <span>Use &ldquo;{trimmedQuery}&rdquo;</span>
                <span className="text-label-sm text-on-surface-variant">Custom</span>
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
