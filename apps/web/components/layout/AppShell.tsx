'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { AuthStatusButton } from '@/components/auth/AuthStatusButton'
import { Logo } from '@/components/layout/Logo'

interface AppShellProps {
  children: ReactNode
  role?: 'agent' | 'admin' | 'student' | 'public'
}

export function AppShell({ children, role = 'public' }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  const getNavItems = () => {
    switch (role) {
      case 'agent':
        return [
          { label: 'Dashboard', href: '/agent' },
          { label: 'Listings', href: '/agent/listings' },
          { label: 'Inquiries', href: '/agent/inquiries' },
          { label: 'Contact Requests', href: '/agent/contact-requests' },
          { label: 'Billing', href: '/agent/billing' },
          { label: 'Profile', href: '/agent/profile' },
        ]
      case 'admin':
        return [
          { label: 'Dashboard', href: '/admin' },
          { label: 'Verifications', href: '/admin/verifications' },
          { label: 'Listings', href: '/admin/listings' },
        ]
      case 'student':
        return [
          { label: 'Home', href: '/' },
          { label: 'Discover', href: '/discover' },
          { label: 'Inquiries', href: '/inbox' },
          { label: 'Preferences', href: '/onboarding/student' },
          { label: 'Match Studio', href: '/match' },
        ]
      default:
        return []
    }
  }

  const navItems = getNavItems()
  const isActive = (href: string) => pathname === href

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="border-b border-outline bg-surface sticky top-0 z-30">
        <div className="max-w-[1200px] mx-auto px-lg sm:px-2xl h-[76px] flex items-center justify-between gap-2xl">
          <Logo />

          {/* Desktop Nav */}
          <nav className="hidden lg:flex gap-sm">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-lg py-md rounded-lg text-label-md font-medium transition-colors ${
                  isActive(item.href)
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface hover:bg-surface-variant'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center gap-lg">
            <AuthStatusButton />

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-md rounded-lg hover:bg-surface-variant"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <nav className="lg:hidden pb-lg space-y-sm border-t border-outline bg-surface-elevated">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block px-lg py-md rounded-lg text-label-md font-medium ${
                  isActive(item.href)
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface hover:bg-surface-variant'
                }`}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      {/* Main content */}
      <main className="max-w-[1200px] mx-auto px-lg sm:px-2xl py-2xl">
        {children}
      </main>
    </div>
  )
}
