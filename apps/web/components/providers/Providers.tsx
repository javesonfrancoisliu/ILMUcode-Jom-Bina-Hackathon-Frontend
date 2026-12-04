'use client'

import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react'
import { ClerkProvider, useAuth } from '@clerk/nextjs'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { registerTokenGetter } from '@/lib/auth'

const ClerkEnabledContext = createContext(false)

export function useClerkEnabled(): boolean {
  return useContext(ClerkEnabledContext)
}

function ClerkTokenSync() {
  const { getToken, isLoaded } = useAuth()
  const getTokenRef = useRef(getToken)
  const isLoadedRef = useRef(isLoaded)
  const waitersRef = useRef<Array<() => void>>([])

  getTokenRef.current = getToken
  isLoadedRef.current = isLoaded

  registerTokenGetter(async () => {
    if (!isLoadedRef.current) {
      await new Promise<void>((resolve) => {
        waitersRef.current.push(resolve)
      })
    }
    return getTokenRef.current()
  })

  useEffect(() => {
    if (isLoaded && waitersRef.current.length > 0) {
      const pending = waitersRef.current.splice(0, waitersRef.current.length)
      for (const resolve of pending) {
        resolve()
      }
    }
  }, [isLoaded])

  useEffect(() => {
    return () => {
      registerTokenGetter(null)
    }
  }, [])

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
