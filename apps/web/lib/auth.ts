export const CLERK_ROUTES = {
  signInUrl: '/sign-in',
  signUpUrl: '/sign-up',
  onboardingUrl: '/onboarding',
  signInFallbackRedirectUrl: '/discover',
  signUpFallbackRedirectUrl: '/onboarding',
} as const

export const AUTH_ME_STALE_TIME_MS = 5 * 60 * 1000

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

export type UserRole = 'student' | 'agent' | 'admin'

export function resolveRoleDestination(role: UserRole): string {
  if (role === 'agent') {
    return '/agent/profile'
  }
  if (role === 'admin') {
    return '/admin'
  }
  return '/onboarding/student'
}

export function resolveRoleHome(role: UserRole): string {
  if (role === 'agent') {
    return '/agent'
  }
  if (role === 'admin') {
    return '/admin'
  }
  return '/discover'
}

export function isRoleAuthorized(
  currentRole: UserRole | null | undefined,
  allowedRole: UserRole
): boolean {
  return currentRole === allowedRole
}

export function isRoleSelectionDisabled(params: {
  isMePending: boolean
  isMeError: boolean
  currentRole?: UserRole
  roleLocked?: boolean
  isSaving: boolean
}): boolean {
  return (
    params.isMePending ||
    params.isMeError ||
    params.isSaving ||
    params.currentRole === 'admin' ||
    Boolean(params.roleLocked)
  )
}

export function shouldHoldOnboardingGate(params: {
  isMePending: boolean
  isMeError?: boolean
  role?: UserRole | null
  roleLocked?: boolean
}): boolean {
  if (params.isMeError) {
    return false
  }
  return params.isMePending || Boolean(params.roleLocked || params.role === 'admin')
}

export function resolvePreferredFullName(params: {
  profileFullName?: string | null
  clerkFullName?: string | null
  clerkFirstName?: string | null
  clerkLastName?: string | null
}): string {
  const fromProfile = (params.profileFullName || '').trim()
  if (fromProfile) {
    return fromProfile
  }
  const fromClerkFull = (params.clerkFullName || '').trim()
  if (fromClerkFull) {
    return fromClerkFull
  }
  return [params.clerkFirstName, params.clerkLastName]
    .map((part) => (part || '').trim())
    .filter(Boolean)
    .join(' ')
}

export interface ProfileMenuItem {
  label: string
  href: string
}

const PROFILE_MENU_ITEMS_BY_ROLE: Record<UserRole, ProfileMenuItem[]> = {
  student: [
    { label: 'My Preferences', href: '/onboarding/student' },
    { label: 'Match Studio', href: '/match' },
    { label: 'Discover Rooms', href: '/discover' },
  ],
  agent: [
    { label: 'Agent Profile', href: '/agent/profile' },
    { label: 'Agent Dashboard', href: '/agent' },
    { label: 'Listings', href: '/agent/listings' },
    { label: 'Billing & Plan', href: '/agent/billing' },
  ],
  admin: [
    { label: 'Admin Console', href: '/admin' },
    { label: 'Verifications', href: '/admin/verifications' },
    { label: 'Listings Moderation', href: '/admin/listings' },
  ],
}

const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student',
  agent: 'Property Agent',
  admin: 'Admin',
}

export function buildProfileMenuItems(role: UserRole | null | undefined): ProfileMenuItem[] {
  if (!role) {
    return [{ label: 'Setup & Role', href: '/onboarding' }]
  }
  return PROFILE_MENU_ITEMS_BY_ROLE[role]
}

export function formatProfileInitials(
  fullName?: string | null,
  email?: string | null
): string {
  const words = (fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
  }
  if (words.length === 1) {
    return words[0][0].toUpperCase()
  }
  const cleanEmail = (email || '').trim()
  if (cleanEmail) {
    return cleanEmail[0].toUpperCase()
  }
  return 'U'
}

export function formatUserRoleLabel(role?: UserRole | null): string {
  if (!role) {
    return 'Account'
  }
  return ROLE_LABELS[role]
}
