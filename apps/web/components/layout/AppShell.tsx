'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, LogOut } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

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
          { label: 'Discover', href: '/student/discover' },
          { label: 'Match Studio', href: '/match' },
        ]
      default:
        return []
    }
  }

  const navItems = getNavItems()
  const isActive = (href: string) => pathname === href

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="text-xl font-bold text-primary">
              RentAja
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    isActive(item.href)
                      ? 'bg-primary text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Right side actions */}
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                <LogOut className="w-4 h-4 mr-2" />
                Sign out
              </Button>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden p-2 rounded-md hover:bg-gray-100"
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
            <nav className="md:hidden pb-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block px-3 py-2 rounded-md text-sm font-medium ${
                    isActive(item.href)
                      ? 'bg-primary text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}
