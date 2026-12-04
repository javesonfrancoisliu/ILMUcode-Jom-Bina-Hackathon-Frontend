import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers/Providers'
import { isClerkConfigured } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'RentAja',
  description: 'Find your space. Find your people.',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <Providers clerkEnabled={isClerkConfigured()}>{children}</Providers>
      </body>
    </html>
  )
}
