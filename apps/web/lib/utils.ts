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

/**
 * Parse Malaysian Ringgit string to sen
 * @param rmString - String like "680" or "RM 680.00"
 * @returns Amount in sen (integer)
 */
export function parseMoney(rmString: string): number {
  const cleaned = rmString.replace(/[^\d.]/g, '')
  const rm = parseFloat(cleaned) || 0
  return Math.round(rm * 100)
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
  formatRelativeTime,
  formatDate,
  debounce,
}
