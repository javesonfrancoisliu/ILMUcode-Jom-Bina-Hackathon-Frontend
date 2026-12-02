/**
 * Landing Page - Public
 */

import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-bg-pale-blue to-bg-main">
      {/* Header */}
      <header className="border-b border-border bg-white/80 backdrop-blur">
        <div className="container-safe py-4 flex items-center justify-between">
          <div className="text-h2 font-display font-bold text-brand-blue">RentAja</div>
          <div className="flex gap-4">
            <Link href="/student/discover">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/agent">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="container-safe py-20 md:py-32 text-center">
        <h1 className="text-display font-display font-bold text-text-primary mb-6 max-w-3xl mx-auto">
          Find Your Space.
          <br />
          Find Your People.
        </h1>
        <p className="text-body text-text-secondary max-w-2xl mx-auto mb-12">
          RentAja is an AI-powered student accommodation marketplace that connects
          students with suitable rooms and compatible roommates.
        </p>

        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/student/discover">
            <Button size="lg" className="gap-2">
              🎓 Find a Room
            </Button>
          </Link>
          <Link href="/agent">
            <Button size="lg" variant="outline" className="gap-2">
              🏢 List Your Property
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
          <div>
            <div className="text-3xl font-bold text-brand-blue">30+</div>
            <p className="text-text-secondary text-sm mt-2">Rooms Available</p>
          </div>
          <div>
            <div className="text-3xl font-bold text-brand-teal">6</div>
            <p className="text-text-secondary text-sm mt-2">Verified Agents</p>
          </div>
          <div>
            <div className="text-3xl font-bold text-brand-amber">24</div>
            <p className="text-text-secondary text-sm mt-2">Student Profiles</p>
          </div>
        </div>
      </main>
    </div>
  )
}
