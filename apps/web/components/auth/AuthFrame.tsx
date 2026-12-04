import { ReactNode } from 'react'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'

const highlights = [
  'Match with rooms and compatible student roommates near your campus',
  'All rents and deposits shown in clear Malaysian Ringgit amounts',
  'Phone, WhatsApp, and email stay masked until you request contact',
]

export function AuthFrame({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface">
      <aside className="lg:col-span-5 bg-charcoal text-on-charcoal p-3xl flex flex-col justify-between gap-2xl">
        <div className="space-y-3xl">
          <Link href="/" aria-label="RentAja home" className="inline-flex items-center gap-md">
            <img src="/rentaja-mark.svg" alt="RentAja" className="w-11 h-11" />
            <span className="text-headline-sm text-on-charcoal">
              Rent<em className="italic font-display text-coral">Aja</em>
            </span>
          </Link>

          <div className="space-y-lg">
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-charcoal">
              {title}
            </h1>
            <p className="text-body-lg text-mint">{subtitle}</p>
          </div>

          <ul className="space-y-md pt-md">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-md text-body-md text-on-charcoal/90">
                <CheckCircle2 className="w-5 h-5 text-mint shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-body-sm text-on-charcoal/70">
          Verified student housing marketplace across Klang Valley campuses.
        </p>
      </aside>

      <main className="lg:col-span-7 flex items-center justify-center p-2xl sm:p-4xl">
        <div className="w-full max-w-md space-y-lg">
          {children}
          <p className="text-center text-body-sm text-on-surface-variant">
            Want to browse first?{' '}
            <Link href="/discover" className="text-primary font-semibold hover:underline">
              Explore available rooms
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
