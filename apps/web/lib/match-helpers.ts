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

export function sanitizePhoneDigits(raw: string | null | undefined): string {
  if (!raw) return ''
  return raw.replace(/[^\d]/g, '')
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
