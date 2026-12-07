'use client'

import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  type ClerkTokenBridge,
  createClerkTokenBridge,
  registerTokenGetter,
} from '@/lib/auth'

const ClerkEnabledContext = createContext(false)

export function useClerkEnabled(): boolean {
  return useContext(ClerkEnabledContext)
}

function ClerkTokenSync() {
  const { getToken, isLoaded } = useAuth()
  const bridgeRef = useRef<ClerkTokenBridge | null>(null)

  if (!bridgeRef.current) {
    bridgeRef.current = createClerkTokenBridge({ isLoaded, getToken })
  }
  const bridge = bridgeRef.current
  bridge.updateState({ isLoaded, getToken })
  registerTokenGetter(bridge.getToken)

  useEffect(() => {
    registerTokenGetter(bridge.getToken)
    return () => {
      registerTokenGetter(null)
      bridge.dispose()
    }
  }, [bridge])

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

  return (
    <ClerkEnabledContext.Provider value={clerkEnabled}>
      <QueryClientProvider client={queryClient}>
        {clerkEnabled && <ClerkTokenSync />}
        {children}
      </QueryClientProvider>
    </ClerkEnabledContext.Provider>
  )
}
