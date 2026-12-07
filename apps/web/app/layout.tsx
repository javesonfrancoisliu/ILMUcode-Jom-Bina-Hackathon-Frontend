import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'
import { Providers } from '@/components/providers/Providers'
import { CLERK_ROUTES, isClerkConfigured } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'RentAja',
  description: 'Find your space. Find your people.',
  icons: {
    icon: '/rentaja-mark.svg',
    shortcut: '/rentaja-mark.svg',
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
          <ClerkProvider
            signInUrl={CLERK_ROUTES.signInUrl}
            signUpUrl={CLERK_ROUTES.signUpUrl}
            signInFallbackRedirectUrl={CLERK_ROUTES.signInFallbackRedirectUrl}
            signUpFallbackRedirectUrl={CLERK_ROUTES.signUpFallbackRedirectUrl}
          >
            {content}
          </ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  )
}
