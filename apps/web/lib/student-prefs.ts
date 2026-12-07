import { PG_INT4_MAX } from './schemas.ts'
import { parseStrictInt } from './utils.ts'

export type StudentSleepSchedule = 'early' | 'flexible' | 'late'
export type StudentRoomType = 'single' | 'master' | 'sharing'

export function normalizeSleepPref(value: unknown): StudentSleepSchedule {
  if (value === 'early' || value === 'early_bird') {
    return 'early'
  }
  if (value === 'late' || value === 'night_owl') {
    return 'late'
  }
  return 'flexible'
}

export function normalizeRoomTypePref(value: unknown): StudentRoomType {
  if (value === 'master') {
    return 'master'
  }
  if (value === 'sharing' || value === 'shared') {
    return 'sharing'
  }
  if (value === 'single' || value === 'middle') {
    return 'single'
  }
  return 'single'
}

export function hasAmenitySelected(amenities: string[], optionId: string): boolean {
  if (amenities.includes(optionId)) {
    return true
  }
  return optionId === 'washing_machine' && amenities.includes('washer')
}

export function toggleAmenitySelection(amenities: string[], optionId: string): string[] {
  if (optionId === 'washing_machine') {
    if (hasAmenitySelected(amenities, 'washing_machine')) {
      return amenities.filter((item) => item !== 'washing_machine' && item !== 'washer')
    }
    return [...amenities, 'washing_machine']
  }
  return amenities.includes(optionId)
    ? amenities.filter((item) => item !== optionId)
    : [...amenities, optionId]
}

export function mergeStudentPrefsGender(
  existingPrefs: Record<string, unknown> | null | undefined,
  nextPrefs: Record<string, unknown>
): Record<string, unknown> {
  const existingGender = existingPrefs?.gender
  if (typeof existingGender === 'string' && existingGender.trim()) {
    return {
      gender: existingGender,
      ...nextPrefs,
    }
  }
  return nextPrefs
}

export function validateStudentBudgetRange(
  minRmRaw: string,
  maxRmRaw: string
): { minRm: number; maxRm: number } | { error: string } {
  const minTrimmed = minRmRaw.trim()
  const maxTrimmed = maxRmRaw.trim()
  const minRm = Number(minTrimmed)
  const maxRm = Number(maxTrimmed)
  if (!minTrimmed || !maxTrimmed || !Number.isFinite(minRm) || minRm <= 0 || !Number.isFinite(maxRm) || maxRm <= 0) {
    return { error: 'Enter positive RM amounts for minimum and maximum budget.' }
  }
  if (minRm > maxRm) {
    return { error: 'Minimum monthly budget cannot exceed maximum monthly budget.' }
  }
  if (Math.round(maxRm * 100) > PG_INT4_MAX) {
    return { error: 'Maximum monthly budget exceeds supported limit.' }
  }
  return { minRm, maxRm }
}

export function parseCommuteMaxMinutes(
  raw: string
): { minutes: number } | { error: string } {
  const parsed = parseStrictInt(raw)
  if (parsed === null || parsed < 1 || parsed > 240) {
    return { error: 'Enter a whole commute time between 1 and 240 minutes.' }
  }
  return { minutes: parsed }
}

export function getLocalTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isValidFutureOrTodayMoveInDate(
  raw: string,
  todayIso: string = getLocalTodayIsoDate()
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return false
  }
  const parsed = new Date(`${raw}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || !parsed.toISOString().startsWith(raw)) {
    return false
  }
  return raw >= todayIso
}
