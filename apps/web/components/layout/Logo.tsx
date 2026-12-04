import Link from 'next/link'

/**
 * RentAja logo, linked to home. Use the official SVG only; never recreate or recolour it.
 */
export function Logo() {
  return (
    <Link
      href="/"
      aria-label="RentAja home"
      className="inline-flex items-center shrink-0 rounded-sm"
    >
      <img src="/rentaja-logo.svg" alt="RentAja" className="h-10 w-auto" />
    </Link>
  )
}
