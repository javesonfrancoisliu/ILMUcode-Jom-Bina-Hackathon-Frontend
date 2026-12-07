import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CLERK_ROUTES,
  createClerkTokenBridge,
  getAuthToken,
  isAuthenticated,
  isClerkConfigured,
  isRoleSelectionDisabled,
  registerTokenGetter,
  resolveGetStartedHref,
  resolveRoleDestination,
} from './auth.ts'

test('CLERK_ROUTES enforces same-origin sign-in and post-auth fallbacks', () => {
  assert.equal(CLERK_ROUTES.signInUrl, '/sign-in')
  assert.equal(CLERK_ROUTES.signUpUrl, '/sign-up')
  assert.equal(CLERK_ROUTES.onboardingUrl, '/onboarding')
  assert.equal(CLERK_ROUTES.signInFallbackRedirectUrl, '/discover')
  assert.equal(CLERK_ROUTES.signUpFallbackRedirectUrl, '/onboarding')
})

test('createClerkTokenBridge preserves in-flight waiters across StrictMode unmount and remount', async () => {
  let tokenValue = 'jwt_strict_mode'
  const bridge = createClerkTokenBridge({
    isLoaded: false,
    getToken: async () => tokenValue,
  })

  bridge.mount()
  const pendingToken = getAuthToken()

  bridge.unmount()
  const clearedTokenPromise = getAuthToken()
  bridge.mount()
  assert.equal(await clearedTokenPromise, null)

  bridge.updateState({
    isLoaded: true,
    getToken: async () => tokenValue,
  })

  try {
    assert.equal(await pendingToken, 'jwt_strict_mode')
    assert.equal(await getAuthToken(), 'jwt_strict_mode')
    assert.equal(await isAuthenticated(), true)

    tokenValue = 'jwt_next'
    assert.equal(await getAuthToken(), 'jwt_next')
  } finally {
    bridge.dispose()
    registerTokenGetter(null)
  }
})

test('createClerkTokenBridge rejects pending waiters after real unmount', async () => {
  const bridge = createClerkTokenBridge({
    isLoaded: false,
    getToken: async () => 'never',
  })

  bridge.mount()
  const pending = getAuthToken()
  bridge.unmount()

  await assert.rejects(() => pending, /unmounted/i)
})

test('createClerkTokenBridge rejects pending waiters if Clerk fails to load within timeout', async () => {
  const bridge = createClerkTokenBridge(
    {
      isLoaded: false,
      getToken: async () => 'never',
    },
    { waitTimeoutMs: 15 }
  )

  bridge.mount()
  try {
    await assert.rejects(() => getAuthToken(), /failed to load in time/i)
  } finally {
    bridge.dispose()
    registerTokenGetter(null)
  }
})

test('isAuthenticated and isClerkConfigured reflect token and env configuration state', async () => {
  const previousKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  try {
    registerTokenGetter(null)
    assert.equal(await isAuthenticated(), false)
    registerTokenGetter(async () => 'jwt_valid')
    assert.equal(await isAuthenticated(), true)

    delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
    assert.equal(isClerkConfigured(), false)
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = '  '
    assert.equal(isClerkConfigured(), false)
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_test_configured'
    assert.equal(isClerkConfigured(), true)
  } finally {
    registerTokenGetter(null)
    if (previousKey === undefined) {
      delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
    } else {
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = previousKey
    }
  }
})

test('resolveGetStartedHref routes signed-out visitors to sign-up and signed-in users to match', () => {
  assert.equal(resolveGetStartedHref(false), '/sign-up')
  assert.equal(resolveGetStartedHref(undefined), '/sign-up')
  assert.equal(resolveGetStartedHref(true), '/match')
})

test('resolveRoleDestination and isRoleSelectionDisabled enforce role routing and admin/loading guards', () => {
  assert.equal(resolveRoleDestination('student'), '/onboarding/student')
  assert.equal(resolveRoleDestination('agent'), '/agent/profile')
  assert.equal(resolveRoleDestination('admin'), '/admin')

  assert.equal(
    isRoleSelectionDisabled({ isMePending: true, isMeError: false, isSaving: false }),
    true
  )
  assert.equal(
    isRoleSelectionDisabled({ isMePending: false, isMeError: true, isSaving: false }),
    true
  )
  assert.equal(
    isRoleSelectionDisabled({ isMePending: false, isMeError: false, currentRole: 'admin', isSaving: false }),
    true
  )
  assert.equal(
    isRoleSelectionDisabled({ isMePending: false, isMeError: false, currentRole: 'student', isSaving: true }),
    true
  )
  assert.equal(
    isRoleSelectionDisabled({ isMePending: false, isMeError: false, currentRole: 'student', isSaving: false }),
    false
  )
})
