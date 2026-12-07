export const CLERK_ROUTES = {
  signInUrl: '/sign-in',
  signUpUrl: '/sign-up',
  signInFallbackRedirectUrl: '/discover',
  signUpFallbackRedirectUrl: '/onboarding/student',
} as const

export interface ClerkTokenBridge {
  getToken: () => Promise<string | null>
  updateState: (next: { isLoaded: boolean; getToken: () => Promise<string | null> }) => void
  dispose: () => void
}

interface PendingTokenWaiter {
  resolve: () => void
  reject: (err: Error) => void
}

let tokenGetter: (() => Promise<string | null>) | null = null

export function createClerkTokenBridge(initial: {
  isLoaded: boolean
  getToken: () => Promise<string | null>
}): ClerkTokenBridge {
  let isLoaded = initial.isLoaded
  let currentGetToken = initial.getToken
  let waiters: PendingTokenWaiter[] = []

  const flushWaiters = () => {
    if (!isLoaded || waiters.length === 0) {
      return
    }
    const pending = waiters
    waiters = []
    for (const waiter of pending) {
      waiter.resolve()
    }
  }

  return {
    getToken: async () => {
      if (!isLoaded) {
        await new Promise<void>((resolve, reject) => {
          waiters.push({ resolve, reject })
        })
      }
      return currentGetToken()
    },
    updateState: (next) => {
      isLoaded = next.isLoaded
      currentGetToken = next.getToken
      flushWaiters()
    },
    dispose: () => {
      const pending = waiters
      waiters = []
      for (const waiter of pending) {
        waiter.reject(new Error('Clerk token sync unmounted'))
      }
    },
  }
}

export function registerTokenGetter(getter: (() => Promise<string | null>) | null): void {
  tokenGetter = getter
}

export async function getAuthToken(): Promise<string | null> {
  if (!tokenGetter) {
    return null
  }
  return tokenGetter()
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getAuthToken()
  return Boolean(token)
}

export function isClerkConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim())
}
