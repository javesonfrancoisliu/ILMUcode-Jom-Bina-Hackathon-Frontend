/**
 * Utility Functions
 */

/**
 * Format integer sen to Malaysian Ringgit string
 * @param sen - Amount in sen (integer)
 * @returns Formatted string like "RM 680.00"
 */
export function formatMoney(sen: number): string {
  if (!Number.isInteger(sen)) {
    console.warn(`formatMoney: expected integer sen, got ${sen}`)
  }
  const rm = sen / 100
  return new Intl.NumberFormat('en-MY', {
    style: 'currency',
    currency: 'MYR',
  }).format(rm)
}

export function parseMoney(rmString: string): number {
  const withoutCurrency = rmString.replace(/RM/gi, '').trim()
  if (!withoutCurrency) {
    return Number.NaN
  }
  if (withoutCurrency.includes(',') && !/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(withoutCurrency)) {
    return Number.NaN
  }
  const normalized = withoutCurrency.replace(/,/g, '')
  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) {
    return Number.NaN
  }
  const negative = normalized.startsWith('-')
  const unsigned = negative ? normalized.slice(1) : normalized
  const [wholePart, fracPart = ''] = unsigned.split('.')
  const padded = `${fracPart}000`.slice(0, 3)
  let sen = Number(wholePart) * 100 + Number(padded.slice(0, 2))
  if (Number(padded[2]) >= 5) {
    sen += 1
  }
  return negative ? -sen : sen
}

export function parseStrictInt(raw: string): number | null {
  const trimmed = raw.trim()
  if (!/^-?\d+$/.test(trimmed)) {
    return null
  }
  const parsed = Number(trimmed)
  return Number.isSafeInteger(parsed) ? parsed : null
}

/**
 * Format relative time (e.g., "2 hours ago")
 * @param date - Date string or Date object
 * @returns Relative time string
 */
export function formatRelativeTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffMs = now.getTime() - dateObj.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) return 'just now'
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHour < 24) return `${diffHour}h ago`
  if (diffDay < 7) return `${diffDay}d ago`

  return dateObj.toLocaleDateString('en-MY')
}

/**
 * Format date to ISO string (YYYY-MM-DD)
 * @param date - Date string or Date object
 * @returns ISO date string
 */
export function formatDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return dateObj.toISOString().split('T')[0]
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export default {
  formatMoney,
  parseMoney,
  parseStrictInt,
  formatRelativeTime,
  formatDate,
  debounce,
}
