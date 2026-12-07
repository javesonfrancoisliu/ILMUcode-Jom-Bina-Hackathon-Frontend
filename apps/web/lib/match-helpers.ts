import { ApiError } from './api.ts'

export type MatchRunStatus =
  | 'queued'
  | 'running'
  | 'complete'
  | 'needs_input'
  | 'no_match'
  | 'failed'

export function isActiveMatchStatus(status: MatchRunStatus | undefined): boolean {
  return status === 'queued' || status === 'running'
}

export function isContactLimitConflict(err: unknown): boolean {
  return err instanceof ApiError && err.status === 409 && err.body.code === 'CONTACT_LIMIT_REACHED'
}

export function sanitizePhoneDigits(raw: string | null | undefined): string {
  if (!raw) return ''
  return raw.replace(/[^\d]/g, '')
}

export function buildTelHref(rawPhone: string | null | undefined): string | null {
  if (!rawPhone) return null
  const trimmed = rawPhone.trim()
  const hasPlus = trimmed.startsWith('+')
  const digits = sanitizePhoneDigits(trimmed)
  if (digits.length < 8) return null
  return `tel:${hasPlus ? `+${digits}` : digits}`
}

export function buildMailtoHref(rawEmail: string | null | undefined): string | null {
  if (!rawEmail) return null
  const trimmed = rawEmail.trim()
  if (!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(trimmed)) {
    return null
  }
  return `mailto:${trimmed}`
}

export function buildWhatsAppHref(
  rawPhone: string | null | undefined,
  unitTitle?: string | null
): string | null {
  const digits = sanitizePhoneDigits(rawPhone)
  if (digits.length < 8) return null
  const label = unitTitle?.trim() || 'your RentAja listing'
  const message = encodeURIComponent(`Hi, I matched with ${label} on RentAja.`)
  return `https://wa.me/${digits}?text=${message}`
}

export const BUNDLE_LABELS = ['Bundle A', 'Bundle B', 'Bundle C'] as const
