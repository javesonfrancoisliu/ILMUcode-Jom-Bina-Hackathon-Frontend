export const CLERK_ROUTES = {
  signInUrl: '/sign-in',
  signUpUrl: '/sign-up',
  onboardingUrl: '/onboarding',
  signInFallbackRedirectUrl: '/discover',
  signUpFallbackRedirectUrl: '/onboarding',
} as const

export interface ClerkTokenBridge {
  getToken: () => Promise<string | null>
  mount: () => void
  unmount: () => void
  updateState: (next: { isLoaded: boolean; getToken: () => Promise<string | null> }) => void
  dispose: () => void
}

interface PendingTokenWaiter {
  resolve: () => void
  reject: (err: Error) => void
  timer: ReturnType<typeof setTimeout>
}

let tokenGetter: (() => Promise<string | null>) | null = null

export function createClerkTokenBridge(
  initial: {
    isLoaded: boolean
    getToken: () => Promise<string | null>
  },
  options?: { waitTimeoutMs?: number }
): ClerkTokenBridge {
  const waitTimeoutMs = options?.waitTimeoutMs ?? 10_000
  let isLoaded = initial.isLoaded
  let currentGetToken = initial.getToken
  let mounted = false
  let unmountTimer: ReturnType<typeof setTimeout> | null = null
  let waiters: PendingTokenWaiter[] = []

  const clearUnmountTimer = () => {
    if (unmountTimer !== null) {
      clearTimeout(unmountTimer)
      unmountTimer = null
    }
  }

  const flushWaiters = () => {
    if (!isLoaded || waiters.length === 0) {
      return
    }
    const pending = waiters
    waiters = []
    for (const waiter of pending) {
      clearTimeout(waiter.timer)
      waiter.resolve()
    }
  }

  const dispose = () => {
    clearUnmountTimer()
    const pending = waiters
    waiters = []
    for (const waiter of pending) {
      clearTimeout(waiter.timer)
      waiter.reject(new Error('Clerk token sync unmounted'))
    }
  }

  const getToken = async (): Promise<string | null> => {
    if (!isLoaded) {
      await new Promise<void>((resolve, reject) => {
        const entry: PendingTokenWaiter = {
          resolve,
          reject,
          timer: setTimeout(() => {
            waiters = waiters.filter((item) => item !== entry)
            reject(new Error('Clerk session failed to load in time'))
          }, waitTimeoutMs),
        }
        waiters.push(entry)
      })
    }
    return currentGetToken()
  }

  return {
    getToken,
    mount: () => {
      mounted = true
      clearUnmountTimer()
      registerTokenGetter(getToken)
    },
    unmount: () => {
      mounted = false
      registerTokenGetter(null)
      clearUnmountTimer()
      unmountTimer = setTimeout(() => {
        unmountTimer = null
        if (!mounted) {
          dispose()
        }
      }, 25)
    },
    updateState: (next) => {
      isLoaded = next.isLoaded
      currentGetToken = next.getToken
      flushWaiters()
    },
    dispose,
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

export function resolveGetStartedHref(isSignedIn?: boolean): string {
  return isSignedIn ? '/match' : CLERK_ROUTES.signUpUrl
}

export function resolveRoleDestination(role: 'student' | 'agent' | 'admin'): string {
  if (role === 'agent') {
    return '/agent/profile'
  }
  if (role === 'admin') {
    return '/admin'
  }
  return '/onboarding/student'
}

export function isRoleSelectionDisabled(params: {
  isMePending: boolean
  isMeError: boolean
  currentRole?: 'student' | 'agent' | 'admin'
  isSaving: boolean
}): boolean {
  return params.isMePending || params.isMeError || params.isSaving || params.currentRole === 'admin'
}
