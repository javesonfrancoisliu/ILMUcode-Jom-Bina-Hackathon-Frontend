/**
 * Landing Page - Public
 * Ported from rentaja_ui_student/landing_page_desktop (student-ui branch).
 */

import Link from 'next/link'
import { Logo } from '@/components/layout/Logo'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ShieldCheck,
  Users,
  UsersRound,
  Scale,
  LockKeyhole,
} from 'lucide-react'

const primaryBtn =
  'inline-flex items-center justify-center gap-sm min-h-[48px] px-2xl rounded-lg bg-primary text-on-primary text-label-lg hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap'
const secondaryBtn =
  'inline-flex items-center justify-center min-h-[48px] px-2xl rounded-lg bg-mint text-on-mint text-label-lg border border-outline hover:bg-mint-hover transition-colors duration-state-change whitespace-nowrap'

const stats = [
  { icon: Building2, value: '148', label: 'Rooms available near campuses' },
  { icon: ShieldCheck, value: '34', label: 'Verified property agents' },
  { icon: Users, value: '412', label: 'Matchable student profiles' },
]

const steps = [
  {
    title: 'Set your preferences.',
    body: 'Share your university, RM budget, move-in date, and daily living habits.',
  },
  {
    title: 'Compare three match bundles.',
    body: 'Review one room paired with one to three compatible roommates, fit reasons, and honest trade-offs.',
  },
  {
    title: 'Contact a verified property agent.',
    body: 'Request a masked roommate introduction first, then move forward with a verified agent.',
  },
]

const features = [
  {
    icon: UsersRound,
    title: 'Room + roommate matching',
    body: 'Every bundle pairs an actual available room with students whose sleep, cleanliness, and noise habits align.',
    highlight: true,
  },
  {
    icon: Scale,
    title: 'Clear reasons and trade-offs',
    body: 'See why a bundle fits, what compromises it involves, and exact questions to confirm before viewing.',
  },
  {
    icon: LockKeyhole,
    title: 'Verified listings and contact privacy',
    body: 'Phone numbers and emails stay hidden until both students agree to an introduction.',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-surface border-b border-outline">
        <div className="max-w-[1200px] mx-auto px-lg sm:px-2xl h-[76px] flex items-center justify-between gap-2xl">
          <Logo />
          <nav aria-label="Public navigation" className="flex items-center gap-sm sm:gap-md shrink-0">
            <Link href="/agent" className={`${secondaryBtn} px-lg sm:px-2xl`}>
              Sign in
            </Link>
            <Link href="/student/discover" className={`${primaryBtn} px-lg sm:px-2xl`}>
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-[1200px] mx-auto px-lg sm:px-2xl py-3xl lg:py-4xl">
          <div className="grid grid-cols-12 gap-2xl items-center">
            <div className="col-span-12 lg:col-span-6 flex flex-col gap-2xl">
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                Find the room. Find the <em className="italic text-brand-red">roommate</em>. Get the agent.
              </h1>
              <p className="text-body-lg text-on-surface-variant max-w-prose text-pretty">
                Tell Rent<span className="text-brand-red font-semibold">Aja</span> where and how you
                want to live. Get three room-and-roommate bundles ranked around your budget, campus
                and lifestyle.
              </p>
              <div className="flex flex-wrap items-center gap-lg pt-sm">
                <Link href="/student/discover" className={primaryBtn}>
                  Find my match
                  <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </Link>
                <Link href="/student/discover" className={secondaryBtn}>
                  Browse rooms
                </Link>
              </div>
            </div>

            {/* Sample bundle card (illustrative, not clickable) */}
            <div className="col-span-12 lg:col-span-6" aria-hidden="true">
              <div className="bg-surface-elevated border border-outline rounded-xl p-2xl shadow-card">
                <div className="flex items-center justify-between gap-md mb-lg">
                  <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-mint text-on-mint">
                    <BadgeCheck className="w-4 h-4" />
                    <span className="text-label-md tabular-nums">86 Strong match</span>
                  </span>
                  <span className="text-label-md text-on-surface-variant">Bundle A • Sample preview</span>
                </div>

                <div className="rounded-lg overflow-hidden border border-outline mb-lg">
                  <img
                    src="https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1200&q=80"
                    alt="Furnished student bedroom near Sunway"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>

                <div className="flex items-baseline justify-between gap-md mb-md">
                  <div>
                    <p className="text-title-lg text-on-surface">Sunway Geo Residences • Master Room</p>
                    <p className="text-body-sm text-on-surface-variant">
                      Bandar Sunway • 6 min walk to Sunway University
                    </p>
                  </div>
                  <p className="text-stat-md text-on-surface tabular-nums shrink-0">
                    RM 850<span className="text-body-sm font-normal text-on-surface-variant">/mo</span>
                  </p>
                </div>

                <div className="pt-md border-t border-outline-variant flex flex-wrap items-center gap-md">
                  {['Aina • Tidy, flexible', 'Priya • Quiet evenings'].map((label) => (
                    <div
                      key={label}
                      className="inline-flex items-center gap-sm px-md py-xs rounded-full bg-mint border border-outline"
                    >
                      <UsersRound className="w-4 h-4 text-primary" />
                      <span className="text-label-md text-on-surface">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust strip (Day 2: GET /api/v1/stats/public) */}
        <section className="border-y border-outline bg-surface-elevated">
          <div className="max-w-[1200px] mx-auto px-lg sm:px-2xl py-2xl">
            <p className="text-label-md text-on-surface-variant uppercase tracking-wider mb-lg">
              Live marketplace snapshot
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2xl">
              {stats.map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-lg">
                  <div className="w-12 h-12 rounded-lg bg-mint flex items-center justify-center text-primary">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-stat-lg text-on-surface tabular-nums">{value}</p>
                    <p className="text-body-md text-on-surface-variant">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-[1200px] mx-auto px-lg sm:px-2xl py-4xl">
          <div className="mb-3xl max-w-2xl">
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-on-surface mb-sm">
              How Rent<em className="italic text-brand-red">Aja</em> works
            </h2>
            <p className="text-body-lg text-on-surface-variant">
              Three focused steps from preferences to a verified viewing.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2xl">
            {steps.map((step, i) => (
              <article
                key={step.title}
                className="bg-surface-elevated border border-outline rounded-xl p-2xl shadow-card flex flex-col gap-md"
              >
                <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-extrabold text-title-md tabular-nums">
                  {i + 1}
                </div>
                <h3 className="text-title-lg text-on-surface">{step.title}</h3>
                <p className="text-body-md text-on-surface-variant">{step.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="max-w-[1200px] mx-auto px-lg sm:px-2xl pb-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2xl">
            {features.map(({ icon: Icon, title, body, highlight }) => (
              <div
                key={title}
                className={`${highlight ? 'bg-mint' : 'bg-surface-elevated'} border border-outline rounded-xl p-2xl flex flex-col gap-sm`}
              >
                <Icon className="w-6 h-6 text-primary" aria-hidden="true" />
                <h3 className="text-title-lg text-on-surface">{title}</h3>
                <p className="text-body-md text-on-surface-variant">{body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline bg-surface-elevated">
        <div className="max-w-[1200px] mx-auto px-lg sm:px-2xl py-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-lg">
          <div className="flex items-center gap-md">
            <img src="/rentaja-mark.svg" alt="RentAja" className="w-9 h-9" />
            <p className="text-body-sm text-on-surface-variant">
              Malaysian student room and roommate matching with verified property agents.
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex items-center gap-2xl">
            <Link href="/student/discover" className="text-label-lg text-on-surface hover:underline">
              Discover
            </Link>
            <Link href="/agent" className="text-label-lg text-on-surface hover:underline">
              Agent portal
            </Link>
            <Link href="/admin" className="text-label-lg text-on-surface hover:underline">
              Admin
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
