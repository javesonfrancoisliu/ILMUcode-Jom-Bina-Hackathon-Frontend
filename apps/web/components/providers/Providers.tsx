'use client'

import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query'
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
  const { getToken, isLoaded, userId } = useAuth()
  const queryClient = useQueryClient()
  const bridgeRef = useRef<ClerkTokenBridge | null>(null)
  const prevUserIdRef = useRef<string | null | undefined>(undefined)

  if (!bridgeRef.current) {
    bridgeRef.current = createClerkTokenBridge({ isLoaded, getToken })
  }
  const bridge = bridgeRef.current

  useEffect(() => {
    bridge.mount()
    return () => {
      bridge.unmount()
    }
  }, [bridge])

  useEffect(() => {
    bridge.updateState({ isLoaded, getToken })
  }, [bridge, isLoaded, getToken])

  useEffect(() => {
    if (!isLoaded) {
      return
    }
    const normalizedUserId = userId ?? null
    if (
      prevUserIdRef.current !== undefined &&
      prevUserIdRef.current !== normalizedUserId
    ) {
      queryClient.clear()
    }
    prevUserIdRef.current = normalizedUserId
  }, [isLoaded, queryClient, userId])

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
