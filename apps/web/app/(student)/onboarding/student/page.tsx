'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cloud,
  Sparkles,
} from 'lucide-react'
import { RoleGate } from '@/components/auth/RoleGate'
import { useClerkEnabled } from '@/components/providers/Providers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { UniversityCombobox } from '@/components/student/UniversityCombobox'
import { ApiError, api } from '@/lib/api'
import { resolvePreferredFullName } from '@/lib/auth'
import { formatAmenityLabel, formatRoomTypeLabel, formatStatusLabel } from '@/lib/labels'
import { qk } from '@/lib/queries'
import {
  StudentProfileOutSchema,
  StudentProfileUpdateSchema,
  type StudentProfileOut,
  type StudentProfileUpdate,
} from '@/lib/schemas'
import {
  formatProfileChoiceLabel,
  getLocalTodayIsoDate,
  hasAmenitySelected,
  HOBBY_PRESETS,
  isValidFutureOrTodayMoveInDate,
  LANGUAGE_PRESETS,
  mergeStudentPrefsGender,
  NATIONALITY_PRESETS,
  normalizeBackgroundValue,
  normalizeCapitalizedTag,
  normalizeCapitalizedTagList,
  normalizeRoomTypePref,
  normalizeSleepPref,
  parseCommuteMaxMinutes,
  PREFER_NOT_TO_SAY,
  RACE_OPTIONS,
  toggleAmenitySelection,
  toggleCapitalizedTag,
  validateStudentBudgetRange,
  type StudentRoomType,
  type StudentSleepSchedule,
} from '@/lib/student-prefs'
import { formatMoney, parseMoney } from '@/lib/utils'

const AMENITY_OPTIONS = [
  { id: 'wifi', label: 'High-speed Wi-Fi' },
  { id: 'aircon', label: 'Air conditioning' },
  { id: 'washing_machine', label: 'Washing machine' },
  { id: 'study_desk', label: 'Study desk' },
  { id: 'kitchen', label: 'Shared kitchen' },
  { id: 'parking', label: 'Parking bay' },
]

const SLEEP_LABELS: Record<StudentSleepSchedule, string> = {
  early: 'Early bird',
  flexible: 'Flexible',
  late: 'Night owl',
}

interface TagChipSelectorProps {
  id: string
  label: string
  presets: readonly string[]
  selected: string[]
  maxItems: number
  placeholder: string
  onChange: (next: string[]) => void
}

function TagChipSelector({
  id,
  label,
  presets,
  selected,
  maxItems,
  placeholder,
  onChange,
}: TagChipSelectorProps) {
  const [customInput, setCustomInput] = useState('')
  const [inputError, setInputError] = useState<string | null>(null)
  const presetLower = new Set(presets.map((item) => item.toLowerCase()))
  const customSelected = selected.filter((item) => !presetLower.has(item.toLowerCase()))

  function handleAddCustom() {
    const normalized = normalizeCapitalizedTag(customInput)
    if (!normalized) {
      setInputError('Use letters, numbers, or basic punctuation (max 32 chars).')
      return
    }
    if (
      selected.length >= maxItems &&
      !selected.some((item) => item.toLowerCase() === normalized.toLowerCase())
    ) {
      setInputError(`You can select up to ${maxItems} items.`)
      return
    }
    if (!selected.some((item) => item.toLowerCase() === normalized.toLowerCase())) {
      onChange([...selected, normalized])
    }
    setCustomInput('')
    setInputError(null)
  }

  return (
    <div className="space-y-sm">
      <div className="flex items-center justify-between gap-sm">
        <label htmlFor={id} className="text-label-md text-on-surface">
          {label}
        </label>
        <span className="text-body-sm text-on-surface-variant tabular-nums">
          {selected.length}/{maxItems} selected
        </span>
      </div>

      <div className="flex flex-wrap gap-sm">
        {presets.map((preset) => {
          const active = selected.some((item) => item.toLowerCase() === preset.toLowerCase())
          return (
            <button
              key={preset}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setInputError(null)
                onChange(toggleCapitalizedTag(selected, preset, maxItems))
              }}
              className={`min-h-[38px] px-md rounded-full text-label-md border transition-colors ${
                active
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-elevated text-on-surface border-outline'
              }`}
            >
              {preset}
            </button>
          )
        })}

        {customSelected.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-pressed={true}
            onClick={() => onChange(toggleCapitalizedTag(selected, tag, maxItems))}
            className="min-h-[38px] px-md rounded-full text-label-md border bg-primary text-on-primary border-primary transition-colors"
          >
            {tag} ×
          </button>
        ))}
      </div>

      <div className="flex gap-sm">
        <Input
          id={id}
          maxLength={32}
          placeholder={placeholder}
          value={customInput}
          onChange={(e) => {
            setCustomInput(e.target.value)
            if (inputError) setInputError(null)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleAddCustom()
            }
          }}
        />
        <Button type="button" variant="outline" onClick={handleAddCustom}>
          Add
        </Button>
      </div>

      {inputError && (
        <p className="text-body-sm text-error" role="alert">
          {inputError}
        </p>
      )}
    </div>
  )
}

interface FormState {
  full_name: string
  phone: string
  gender: 'female' | 'male' | ''
  nationality_choice: string
  nationality_custom: string
  race: string
  languages: string[]
  hobbies: string[]
  university: string
  move_in_date: string
  lease_months: number
  budget_min_rm: string
  budget_max_rm: string
  roommate_gender: 'female' | 'male' | 'any'
  room_type: StudentRoomType
  commute_max_minutes: string
  sleep: StudentSleepSchedule
  guests: 'rarely' | 'sometimes' | 'often'
  cleanliness: number
  smoking: boolean
  amenities: string[]
  bio: string
  matchable: boolean
}

const DEFAULT_FORM: FormState = {
  full_name: '',
  phone: '',
  gender: '',
  nationality_choice: '',
  nationality_custom: '',
  race: '',
  languages: ['English'],
  hobbies: [],
  university: '',
  move_in_date: '',
  lease_months: 12,
  budget_min_rm: '',
  budget_max_rm: '',
  roommate_gender: 'any',
  room_type: 'single',
  commute_max_minutes: '25',
  sleep: 'flexible',
  guests: 'rarely',
  cleanliness: 4,
  smoking: false,
  amenities: ['wifi', 'aircon'],
  bio: '',
  matchable: true,
}

function fromProfile(
  profile: StudentProfileOut,
  suggestedFullName = ''
): FormState {
  const prefs = profile.prefs || {}
  const amenities = Array.isArray(prefs.amenities)
    ? prefs.amenities.filter((item): item is string => typeof item === 'string')
    : DEFAULT_FORM.amenities
  const rg = prefs.roommate_gender
  const roommateGender =
    rg === 'female' || rg === 'male' || rg === 'any' ? rg : DEFAULT_FORM.roommate_gender
  const sleep = normalizeSleepPref(prefs.sleep)
  const guestsVal = prefs.guests
  const guests =
    guestsVal === 'rarely' || guestsVal === 'sometimes' || guestsVal === 'often'
      ? guestsVal
      : DEFAULT_FORM.guests
  const cleanliness =
    typeof prefs.cleanliness === 'number' && prefs.cleanliness >= 1 && prefs.cleanliness <= 5
      ? prefs.cleanliness
      : DEFAULT_FORM.cleanliness

  const ownGender =
    prefs.gender === 'female' || prefs.gender === 'male' ? prefs.gender : ''

  const savedNationality =
    typeof prefs.nationality === 'string'
      ? normalizeBackgroundValue(prefs.nationality, 60) || ''
      : ''
  const isPresetNationality =
    savedNationality === PREFER_NOT_TO_SAY ||
    NATIONALITY_PRESETS.some(
      (preset) => preset.toLowerCase() === savedNationality.toLowerCase()
    )
  const nationalityChoice = savedNationality
    ? isPresetNationality
      ? savedNationality
      : '__custom__'
    : ''
  const nationalityCustom =
    savedNationality && !isPresetNationality ? savedNationality : ''

  const savedRace =
    typeof prefs.race === 'string' ? normalizeBackgroundValue(prefs.race, 48) || '' : ''
  const savedLanguages = normalizeCapitalizedTagList(prefs.languages, 8)
  const savedHobbies = normalizeCapitalizedTagList(prefs.hobbies, 10)

  return {
    full_name: resolvePreferredFullName({
      profileFullName: profile.full_name,
      clerkFullName: suggestedFullName,
    }),
    phone: profile.phone || '',
    gender: ownGender,
    nationality_choice: nationalityChoice,
    nationality_custom: nationalityCustom,
    race: savedRace,
    languages: savedLanguages.length > 0 ? savedLanguages : DEFAULT_FORM.languages,
    hobbies: savedHobbies,
    university: profile.university || DEFAULT_FORM.university,
    move_in_date: profile.move_in_date || '',
    lease_months: profile.lease_months ?? 12,
    budget_min_rm:
      profile.budget_min != null && profile.budget_min > 0
        ? String(Math.round(profile.budget_min / 100))
        : '',
    budget_max_rm:
      profile.budget_max != null && profile.budget_max > 0
        ? String(Math.round(profile.budget_max / 100))
        : '',
    roommate_gender: roommateGender,
    room_type: normalizeRoomTypePref(prefs.room_type),
    commute_max_minutes:
      typeof prefs.commute_max_minutes === 'number'
        ? String(prefs.commute_max_minutes)
        : '25',
    sleep,
    guests,
    cleanliness,
    smoking: typeof prefs.smoking === 'boolean' ? prefs.smoking : false,
    amenities,
    bio: profile.bio || '',
    matchable: profile.matchable,
  }
}

function StudentOnboardingContent({
  suggestedFullName = '',
}: {
  suggestedFullName?: string
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [form, setForm] = useState<FormState>(DEFAULT_FORM)
  const [hasTouchedFullName, setHasTouchedFullName] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null)
  const [errorText, setErrorText] = useState<string | null>(null)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const todayIso = useMemo(() => getLocalTodayIsoDate(), [])

  const { data: profile, isLoading, error, refetch } = useQuery({
    queryKey: qk.student.profile(),
    queryFn: async () =>
      StudentProfileOutSchema.parse(await api<StudentProfileOut>('/me/profile')),
  })

  const saveMutation = useMutation({
    mutationFn: async (payload: StudentProfileUpdate) =>
      StudentProfileOutSchema.parse(
        await api<StudentProfileOut>('/me/profile', {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      ),
    onSuccess: (updated) => {
      queryClient.setQueryData(qk.student.profile(), updated)
      setForm(fromProfile(updated, ''))
      setLastSyncedAt(updated.updated_at)
      setSavedAt(new Date().toLocaleTimeString())
      setErrorText(null)
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        setErrorText(err.body.message)
        return
      }
      setErrorText('Unable to save student preferences.')
    },
  })

  useEffect(() => {
    if (!profile || saveMutation.isPending) {
      return
    }
    if (lastSyncedAt !== profile.updated_at) {
      setForm(fromProfile(profile, hasTouchedFullName ? '' : suggestedFullName))
      setLastSyncedAt(profile.updated_at)
    }
  }, [profile, lastSyncedAt, saveMutation.isPending, hasTouchedFullName, suggestedFullName])

  useEffect(() => {
    if (!profile || hasTouchedFullName || !suggestedFullName) {
      return
    }
    setForm((prev) => (prev.full_name.trim() ? prev : { ...prev, full_name: suggestedFullName }))
  }, [profile, hasTouchedFullName, suggestedFullName])

  function buildPayload(requireComplete: boolean): StudentProfileUpdate | null {
    const hasAnyBudget = Boolean(form.budget_min_rm.trim() || form.budget_max_rm.trim())
    let budgetMinSen: number | undefined
    let budgetMaxSen: number | undefined

    if (requireComplete || (form.budget_min_rm.trim() && form.budget_max_rm.trim())) {
      const budgetResult = validateStudentBudgetRange(form.budget_min_rm, form.budget_max_rm)
      if ('error' in budgetResult) {
        setErrorText(budgetResult.error)
        return null
      }
      budgetMinSen = Math.round(budgetResult.minRm * 100)
      budgetMaxSen = Math.round(budgetResult.maxRm * 100)
    } else if (hasAnyBudget) {
      if (form.budget_min_rm.trim()) {
        const minSen = parseMoney(form.budget_min_rm)
        if (!Number.isFinite(minSen) || minSen <= 0) {
          setErrorText('Enter a positive RM amount for minimum budget.')
          return null
        }
        budgetMinSen = minSen
      }
      if (form.budget_max_rm.trim()) {
        const maxSen = parseMoney(form.budget_max_rm)
        if (!Number.isFinite(maxSen) || maxSen <= 0) {
          setErrorText('Enter a positive RM amount for maximum budget.')
          return null
        }
        budgetMaxSen = maxSen
      }
    }

    if (requireComplete && !form.full_name.trim()) {
      setErrorText('Enter your full name before completing your profile.')
      return null
    }
    if (requireComplete && !form.university.trim()) {
      setErrorText('Select or enter your university before saving.')
      return null
    }
    if (requireComplete && !form.move_in_date) {
      setErrorText('Select a target move-in date before saving.')
      return null
    }
    if (form.move_in_date && !isValidFutureOrTodayMoveInDate(form.move_in_date, todayIso)) {
      setErrorText('Move-in date cannot be in the past. Choose today or a future date.')
      return null
    }

    const rawNationality =
      form.nationality_choice === '__custom__'
        ? form.nationality_custom
        : form.nationality_choice
    const normalizedNationality = rawNationality
      ? normalizeBackgroundValue(rawNationality, 60)
      : null
    if (rawNationality.trim() && !normalizedNationality) {
      setErrorText('Enter a valid nationality using letters and spaces (max 60 characters).')
      return null
    }
    if (requireComplete && !normalizedNationality) {
      setErrorText('Select your nationality (or Prefer not to say) before matching.')
      return null
    }
    if (requireComplete && !form.race) {
      setErrorText('Select your race or choose Prefer not to say before matching.')
      return null
    }
    if (requireComplete && form.languages.length === 0) {
      setErrorText('Select at least 1 spoken language on Step 2 before matching.')
      return null
    }
    if (requireComplete && form.hobbies.length === 0) {
      setErrorText('Select at least 1 hobby or interest on Step 2 before matching.')
      return null
    }

    const commuteResult = parseCommuteMaxMinutes(form.commute_max_minutes)
    if ('error' in commuteResult) {
      setErrorText(commuteResult.error)
      return null
    }

    const nextPrefs = mergeStudentPrefsGender(profile?.prefs, {
      gender: form.gender || null,
      nationality: normalizedNationality || null,
      race: form.race || null,
      languages: form.languages,
      hobbies: form.hobbies,
      roommate_gender: form.roommate_gender,
      room_type: form.room_type || null,
      commute_max_minutes: commuteResult.minutes,
      sleep: form.sleep,
      guests: form.guests,
      cleanliness: form.cleanliness,
      smoking: form.smoking,
      amenities: form.amenities,
    })

    const candidate: StudentProfileUpdate = {
      full_name: form.full_name.trim() || null,
      phone: form.phone.trim() || null,
      ...(form.university.trim() ? { university: form.university.trim() } : {}),
      ...(budgetMinSen !== undefined ? { budget_min: budgetMinSen } : {}),
      ...(budgetMaxSen !== undefined ? { budget_max: budgetMaxSen } : {}),
      ...(form.move_in_date ? { move_in_date: form.move_in_date } : {}),
      lease_months: form.lease_months,
      matchable: form.matchable,
      bio: form.bio.trim() || null,
      prefs: nextPrefs,
    }
    const validated = StudentProfileUpdateSchema.safeParse(candidate)
    if (!validated.success) {
      setErrorText(validated.error.issues[0]?.message || 'Check your profile values.')
      return null
    }
    setErrorText(null)
    return validated.data
  }

  async function handleSave(navigateToMatch: boolean) {
    const payload = buildPayload(navigateToMatch)
    if (!payload) return
    try {
      const updated = await saveMutation.mutateAsync(payload)
      if (updated && navigateToMatch) {
        router.push('/match')
      }
    } catch {
      return
    }
  }

  function navigateToStep(nextStep: 1 | 2 | 3) {
    if (step === 1 && nextStep > 1) {
      const budgetResult = validateStudentBudgetRange(form.budget_min_rm, form.budget_max_rm)
      if ('error' in budgetResult) {
        setErrorText(budgetResult.error)
        return
      }
      setErrorText(null)
    }
    setStep(nextStep)
  }

  function toggleAmenity(id: string) {
    setForm((prev) => ({
      ...prev,
      amenities: toggleAmenitySelection(prev.amenities, id),
    }))
  }

  const loadApiError = error instanceof ApiError ? error : null

  return (
    <div className="max-w-[920px] mx-auto space-y-2xl">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <div>
          <h1 className="font-display text-headline-lg text-on-surface">
            Student Onboarding
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Tell RentAja your budget, campus, and daily habits to compose three match bundles.
          </p>
        </div>

        <div className="flex items-center gap-md">
          <span
            role="status"
            className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-mint text-on-mint text-label-md"
          >
            <Cloud className="w-4 h-4" aria-hidden="true" />
            {saveMutation.isPending
              ? 'Saving...'
              : savedAt
                ? `Saved ${savedAt}`
                : 'Profile synced'}
          </span>
          <Link
            href="/match"
            className="inline-flex items-center px-lg py-sm rounded-lg border border-outline bg-surface-elevated text-label-md hover:bg-surface-variant"
          >
            Match Studio
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-error-container border border-error/30 rounded-xl p-xl flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <div className="flex items-start gap-md text-on-error-container">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="text-title-md">Unable to load your student profile</p>
              <p className="text-body-sm">
                {loadApiError
                  ? loadApiError.body.message
                  : 'Sign in with a student account and confirm the backend API is running.'}
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      <nav aria-label="Onboarding steps" className="grid grid-cols-1 sm:grid-cols-3 gap-md">
        {[
          { id: 1 as const, label: 'Housing needs' },
          { id: 2 as const, label: 'Lifestyle compatibility' },
          { id: 3 as const, label: 'Visibility & review' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => navigateToStep(item.id)}
            className={`text-left p-lg rounded-xl bg-surface-elevated flex items-center gap-md transition-colors ${
              step === item.id ? 'border-2 border-primary' : 'border border-outline'
            }`}
          >
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-label-lg shrink-0 ${
                step === item.id ? 'bg-primary text-on-primary' : 'bg-mint text-on-mint'
              }`}
            >
              {item.id}
            </span>
            <div>
              <p className="text-label-sm text-on-surface-variant">Step {item.id}</p>
              <p className="text-title-md text-on-surface">{item.label}</p>
            </div>
          </button>
        ))}
      </nav>

      {isLoading ? (
        <div className="bg-surface-elevated border border-outline rounded-xl p-3xl animate-pulse space-y-lg">
          <div className="h-7 bg-surface-variant rounded w-1/2" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
            <div className="h-12 bg-surface-variant rounded" />
            <div className="h-12 bg-surface-variant rounded" />
            <div className="h-12 bg-surface-variant rounded" />
            <div className="h-12 bg-surface-variant rounded" />
          </div>
        </div>
      ) : error ? null : (
        <section className="bg-surface-elevated border border-outline rounded-xl p-2xl sm:p-3xl shadow-card space-y-2xl">
          {step === 1 && (
            <>
              <div>
                <h2 className="font-display text-headline-lg text-on-surface">
                  Where and when do you need a room?
                </h2>
                <p className="text-body-md text-on-surface-variant mt-xs">
                  Monthly budget values are saved in integer sen on the API.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
                <div className="space-y-xs md:col-span-2">
                  <label htmlFor="ob-fullname" className="text-label-md text-on-surface">
                    Full name (shown to agents)
                  </label>
                  <Input
                    id="ob-fullname"
                    maxLength={120}
                    placeholder="e.g., Aina Rahman"
                    value={form.full_name}
                    onChange={(e) => {
                      setHasTouchedFullName(true)
                      setForm((prev) => ({ ...prev, full_name: e.target.value }))
                    }}
                  />
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-phone" className="text-label-md text-on-surface">
                    Phone or WhatsApp (optional)
                  </label>
                  <Input
                    id="ob-phone"
                    type="tel"
                    maxLength={32}
                    placeholder="e.g., +60123456789"
                    value={form.phone}
                    onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  />
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-gender" className="text-label-md text-on-surface">
                    Your gender (optional)
                  </label>
                  <select
                    id="ob-gender"
                    value={form.gender}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        gender:
                          e.target.value === 'female' || e.target.value === 'male'
                            ? e.target.value
                            : '',
                      }))
                    }
                    className="flex h-11 w-full rounded-md border border-outline bg-surface-elevated px-md text-body-md text-on-surface"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                  </select>
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-nationality" className="text-label-md text-on-surface">
                    Nationality
                  </label>
                  <select
                    id="ob-nationality"
                    value={form.nationality_choice}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        nationality_choice: e.target.value,
                        nationality_custom:
                          e.target.value === '__custom__' ? prev.nationality_custom : '',
                      }))
                    }
                    className="flex h-11 w-full rounded-md border border-outline bg-surface-elevated px-md text-body-md text-on-surface"
                  >
                    <option value="">Select nationality...</option>
                    {NATIONALITY_PRESETS.map((nat) => (
                      <option key={nat} value={nat}>
                        {nat}
                      </option>
                    ))}
                    <option value="__custom__">Other (type nationality)</option>
                    <option value={PREFER_NOT_TO_SAY}>Prefer not to say</option>
                  </select>
                  {form.nationality_choice === '__custom__' && (
                    <Input
                      id="ob-nationality-custom"
                      maxLength={60}
                      placeholder="e.g., Thai"
                      value={form.nationality_custom}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, nationality_custom: e.target.value }))
                      }
                      onBlur={() => {
                        const normalized = normalizeBackgroundValue(form.nationality_custom, 60)
                        if (normalized && normalized !== PREFER_NOT_TO_SAY) {
                          setForm((prev) => ({ ...prev, nationality_custom: normalized }))
                        }
                      }}
                      className="mt-xs"
                    />
                  )}
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-race" className="text-label-md text-on-surface">
                    Race / ethnicity
                  </label>
                  <select
                    id="ob-race"
                    value={form.race}
                    onChange={(e) => setForm((prev) => ({ ...prev, race: e.target.value }))}
                    className="flex h-11 w-full rounded-md border border-outline bg-surface-elevated px-md text-body-md text-on-surface"
                  >
                    <option value="">Select option...</option>
                    {RACE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-uni" className="text-label-md text-on-surface">
                    University
                  </label>
                  <UniversityCombobox
                    id="ob-uni"
                    value={form.university}
                    onChange={(nextValue) =>
                      setForm((prev) => ({ ...prev, university: nextValue }))
                    }
                  />
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-room-type" className="text-label-md text-on-surface">
                    Preferred room type
                  </label>
                  <select
                    id="ob-room-type"
                    value={form.room_type}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        room_type: normalizeRoomTypePref(e.target.value),
                      }))
                    }
                    className="flex h-11 w-full rounded-md border border-outline bg-surface-elevated px-md text-body-md text-on-surface"
                  >
                    <option value="single">Single room</option>
                    <option value="master">Master room</option>
                    <option value="sharing">Shared room</option>
                  </select>
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-movein" className="text-label-md text-on-surface">
                    Move-in date
                  </label>
                  <Input
                    id="ob-movein"
                    type="date"
                    min={todayIso}
                    value={form.move_in_date}
                    onChange={(e) => {
                      const nextDate = e.target.value
                      setForm((prev) => ({ ...prev, move_in_date: nextDate }))
                      if (nextDate && !isValidFutureOrTodayMoveInDate(nextDate, todayIso)) {
                        setErrorText('Move-in date cannot be in the past. Choose today or a future date.')
                      } else {
                        setErrorText(null)
                      }
                    }}
                  />
                  {form.move_in_date && !isValidFutureOrTodayMoveInDate(form.move_in_date, todayIso) && (
                    <p className="text-body-sm text-error">
                      Choose today ({todayIso}) or a future date.
                    </p>
                  )}
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-lease" className="text-label-md text-on-surface">
                    Lease length (months)
                  </label>
                  <select
                    id="ob-lease"
                    value={form.lease_months}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, lease_months: Number(e.target.value) }))
                    }
                    className="flex h-11 w-full rounded-md border border-outline bg-surface-elevated px-md text-body-md text-on-surface"
                  >
                    {![6, 12, 24].includes(form.lease_months) && (
                      <option value={form.lease_months}>{form.lease_months} months</option>
                    )}
                    <option value={6}>6 months</option>
                    <option value={12}>12 months</option>
                    <option value={24}>24 months</option>
                  </select>
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-min" className="text-label-md text-on-surface">
                    Minimum monthly budget (RM)
                  </label>
                  <Input
                    id="ob-min"
                    type="number"
                    min={100}
                    placeholder="e.g., 650"
                    value={form.budget_min_rm}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, budget_min_rm: e.target.value }))
                    }
                  />
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-max" className="text-label-md text-on-surface">
                    Maximum monthly budget (RM)
                  </label>
                  <Input
                    id="ob-max"
                    type="number"
                    min={100}
                    placeholder="e.g., 950"
                    value={form.budget_max_rm}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, budget_max_rm: e.target.value }))
                    }
                  />
                </div>
              </div>

              <fieldset className="space-y-sm">
                <legend className="text-label-md text-on-surface">
                  Roommate gender preference
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
                  {[
                    { value: 'female' as const, label: 'Female' },
                    { value: 'male' as const, label: 'Male' },
                    { value: 'any' as const, label: 'No preference' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, roommate_gender: option.value }))
                      }
                      className={`min-h-[48px] px-lg rounded-md text-label-lg text-left border transition-colors ${
                        form.roommate_gender === option.value
                          ? 'border-2 border-primary bg-mint text-on-mint'
                          : 'border-outline bg-surface-elevated text-on-surface'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h2 className="font-display text-headline-lg text-on-surface">
                  How do you live day to day?
                </h2>
                <p className="text-body-md text-on-surface-variant mt-xs">
                  Used to score roommate compatibility and surface honest trade-offs.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
                <div className="space-y-xs">
                  <label htmlFor="ob-sleep" className="text-label-md text-on-surface">
                    Daily schedule
                  </label>
                  <select
                    id="ob-sleep"
                    value={form.sleep}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sleep: normalizeSleepPref(e.target.value),
                      }))
                    }
                    className="flex h-11 w-full rounded-md border border-outline bg-surface-elevated px-md text-body-md text-on-surface"
                  >
                    <option value="early">Early bird</option>
                    <option value="flexible">Flexible</option>
                    <option value="late">Night owl</option>
                  </select>
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-guests" className="text-label-md text-on-surface">
                    Guests
                  </label>
                  <select
                    id="ob-guests"
                    value={form.guests}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        guests: e.target.value as FormState['guests'],
                      }))
                    }
                    className="flex h-11 w-full rounded-md border border-outline bg-surface-elevated px-md text-body-md text-on-surface"
                  >
                    <option value="rarely">Rarely</option>
                    <option value="sometimes">Sometimes</option>
                    <option value="often">Often</option>
                  </select>
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-clean" className="text-label-md text-on-surface">
                    Cleanliness ({form.cleanliness}/5)
                  </label>
                  <input
                    id="ob-clean"
                    type="range"
                    min={1}
                    max={5}
                    value={form.cleanliness}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, cleanliness: Number(e.target.value) }))
                    }
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-body-sm text-on-surface-variant">
                    <span>1 Relaxed</span>
                    <span>3 Balanced</span>
                    <span>5 Very tidy</span>
                  </div>
                </div>

                <div className="space-y-xs">
                  <label htmlFor="ob-commute" className="text-label-md text-on-surface">
                    Max commute (minutes)
                  </label>
                  <Input
                    id="ob-commute"
                    type="number"
                    min={5}
                    max={120}
                    value={form.commute_max_minutes}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, commute_max_minutes: e.target.value }))
                    }
                  />
                </div>
              </div>

              <TagChipSelector
                id="ob-languages"
                label="Spoken languages"
                presets={LANGUAGE_PRESETS}
                selected={form.languages}
                maxItems={8}
                placeholder="Type another language (e.g., French) and press Add"
                onChange={(next) => setForm((prev) => ({ ...prev, languages: next }))}
              />

              <TagChipSelector
                id="ob-hobbies"
                label="Hobbies & interests"
                presets={HOBBY_PRESETS}
                selected={form.hobbies}
                maxItems={10}
                placeholder="Type another hobby (e.g., Board Games) and press Add"
                onChange={(next) => setForm((prev) => ({ ...prev, hobbies: next }))}
              />

              <div className="space-y-sm">
                <span className="text-label-md text-on-surface">Preferred amenities</span>
                <div className="flex flex-wrap gap-sm">
                  {AMENITY_OPTIONS.map((amenity) => {
                    const active = hasAmenitySelected(form.amenities, amenity.id)
                    return (
                      <button
                        key={amenity.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleAmenity(amenity.id)}
                        className={`min-h-[40px] px-lg rounded-full text-label-md border transition-colors ${
                          active
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-elevated text-on-surface border-outline'
                        }`}
                      >
                        {amenity.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <label className="flex items-center gap-md cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.smoking}
                  onChange={(e) => setForm((prev) => ({ ...prev, smoking: e.target.checked }))}
                  className="w-5 h-5 rounded text-primary"
                />
                <span className="text-body-md text-on-surface">
                  I smoke or am comfortable living with smokers
                </span>
              </label>

              <div className="space-y-xs">
                <label htmlFor="ob-bio" className="text-label-md text-on-surface">
                  Short note for matching context (optional)
                </label>
                <Textarea
                  id="ob-bio"
                  rows={3}
                  maxLength={2000}
                  placeholder="Share study routine, dietary preferences, or commute details..."
                  value={form.bio}
                  onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
                />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h2 className="font-display text-headline-lg text-on-surface">
                  Visibility and review
                </h2>
                <p className="text-body-md text-on-surface-variant mt-xs">
                  Control whether your masked profile appears as a compatible roommate.
                </p>
              </div>

              <label className="rounded-xl bg-mint border border-outline p-xl flex items-start justify-between gap-lg cursor-pointer">
                <div className="space-y-xs">
                  <span className="text-title-md text-on-surface block">
                    Make my masked roommate profile visible to compatible students
                  </span>
                  <span className="text-body-md text-on-surface-variant block">
                    Phone, email, and full identity remain hidden in all match payloads.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={form.matchable}
                  onChange={(e) => setForm((prev) => ({ ...prev, matchable: e.target.checked }))}
                  className="w-6 h-6 rounded text-primary mt-xs shrink-0"
                />
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                <div className="rounded-xl border border-outline p-xl space-y-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-title-md text-on-surface">Housing needs</h3>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-label-md text-primary hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="text-body-md text-on-surface-variant">
                    {form.university || 'University not selected'} · {formatRoomTypeLabel(form.room_type)}
                  </p>
                  <p className="text-body-md text-on-surface-variant tabular-nums">
                    {(() => {
                      const budgetResult = validateStudentBudgetRange(
                        form.budget_min_rm,
                        form.budget_max_rm
                      )
                      if ('error' in budgetResult) {
                        return 'Budget not set'
                      }
                      return `${formatMoney(Math.round(budgetResult.minRm * 100))} to ${formatMoney(Math.round(budgetResult.maxRm * 100))}/mo`
                    })()}
                  </p>
                  <p className="text-body-md text-on-surface-variant">
                    Move-in {form.move_in_date || 'Not set'} · {form.lease_months} months
                  </p>
                </div>

                <div className="rounded-xl border border-outline p-xl space-y-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-title-md text-on-surface">Lifestyle</h3>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-label-md text-primary hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="text-body-md text-on-surface-variant">
                    Schedule: {SLEEP_LABELS[form.sleep]} · Cleanliness {form.cleanliness}/5
                  </p>
                  <p className="text-body-md text-on-surface-variant">
                    Guests: {formatStatusLabel(form.guests)} · Smoking: {form.smoking ? 'Yes' : 'No'}
                  </p>
                  <p className="text-body-md text-on-surface-variant">
                    Amenities: {form.amenities.map(formatAmenityLabel).filter(Boolean).join(', ') || 'None selected'}
                  </p>
                  <p className="text-body-md text-on-surface-variant">
                    Nationality:{' '}
                    {formatProfileChoiceLabel(
                      form.nationality_choice === '__custom__'
                        ? form.nationality_custom
                        : form.nationality_choice
                    )}{' '}
                    · Race: {formatProfileChoiceLabel(form.race)}
                  </p>
                  <p className="text-body-md text-on-surface-variant">
                    Languages: {form.languages.join(', ') || 'None selected'}
                  </p>
                  <p className="text-body-md text-on-surface-variant">
                    Hobbies: {form.hobbies.join(', ') || 'None selected'}
                  </p>
                </div>
              </div>
            </>
          )}

          {errorText && (
            <div className="rounded-lg bg-error-container text-on-error-container p-md text-body-sm" role="alert">
              {errorText}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-md pt-md border-t border-outline-variant">
            {step > 1 ? (
              <Button variant="secondary" type="button" onClick={() => setStep((step - 1) as 1 | 2)}>
                <ArrowLeft className="w-4 h-4 mr-xs" />
                Back
              </Button>
            ) : (
              <div />
            )}

            <div className="flex flex-wrap gap-md">
              <Button
                type="button"
                variant="outline"
                isLoading={saveMutation.isPending}
                onClick={() => handleSave(false)}
              >
                <CheckCircle2 className="w-4 h-4 mr-xs" />
                Save draft
              </Button>

              {step < 3 ? (
                <Button type="button" onClick={() => navigateToStep((step + 1) as 2 | 3)}>
                  Continue
                  <ArrowRight className="w-4 h-4 ml-xs" />
                </Button>
              ) : (
                <Button
                  type="button"
                  isLoading={saveMutation.isPending}
                  onClick={() => handleSave(true)}
                >
                  <Sparkles className="w-4 h-4 mr-xs" />
                  Save &amp; Find my matches
                </Button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

function ClerkStudentOnboardingContent() {
  const { user } = useUser()
  const suggestedFullName = resolvePreferredFullName({
    clerkFullName: user?.fullName,
    clerkFirstName: user?.firstName,
    clerkLastName: user?.lastName,
  })
  return <StudentOnboardingContent suggestedFullName={suggestedFullName} />
}

export default function StudentOnboardingPage() {
  const clerkEnabled = useClerkEnabled()
  return (
    <RoleGate allowedRole="student">
      {clerkEnabled ? <ClerkStudentOnboardingContent /> : <StudentOnboardingContent />}
    </RoleGate>
  )
}
