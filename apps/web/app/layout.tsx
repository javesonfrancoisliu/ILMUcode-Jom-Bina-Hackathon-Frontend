import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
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
  const clerkEnabled = isClerkConfigured()
  const content = <Providers clerkEnabled={clerkEnabled}>{children}</Providers>

  return (
    <html lang="en">
      <body>
        {clerkEnabled ? (
          <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up">
            {content}
          </ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  )
}
