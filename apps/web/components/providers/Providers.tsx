'use client'

import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { ClerkProvider, useAuth } from '@clerk/nextjs'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { registerTokenGetter } from '@/lib/auth'

const ClerkEnabledContext = createContext(false)

export function useClerkEnabled(): boolean {
  return useContext(ClerkEnabledContext)
}

function ClerkTokenSync() {
  const { getToken } = useAuth()

  useEffect(() => {
    registerTokenGetter(() => getToken())
    return () => {
      registerTokenGetter(null)
    }
  }, [getToken])

  return null
}

export function Providers({
  children,
  clerkEnabled,
}: {
  children: ReactNode
  clerkEnabled: boolean
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      })
  )

  const content = (
    <ClerkEnabledContext.Provider value={clerkEnabled}>
      <QueryClientProvider client={queryClient}>
        {clerkEnabled && <ClerkTokenSync />}
        {children}
      </QueryClientProvider>
    </ClerkEnabledContext.Provider>
  )

  if (!clerkEnabled) {
    return content
  }

  return (
    <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up">
      {content}
    </ClerkProvider>
  )
}
