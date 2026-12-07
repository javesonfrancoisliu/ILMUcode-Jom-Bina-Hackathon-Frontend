import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CLERK_ROUTES,
  buildProfileMenuItems,
  createClerkTokenBridge,
  formatProfileInitials,
  formatUserRoleLabel,
  getAuthToken,
  isAuthenticated,
  isClerkConfigured,
  isRoleAuthorized,
  isRoleSelectionDisabled,
  registerTokenGetter,
  resolveGetStartedHref,
  resolvePreferredFullName,
  resolveRoleDestination,
  resolveRoleHome,
  shouldHoldOnboardingGate,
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
    isRoleSelectionDisabled({
      isMePending: false,
      isMeError: false,
      currentRole: 'student',
      roleLocked: true,
      isSaving: false,
    }),
    true
  )
  assert.equal(
    isRoleSelectionDisabled({ isMePending: false, isMeError: false, currentRole: 'student', isSaving: false }),
    false
  )
})

test('resolveRoleHome maps each role to its home workspace', () => {
  assert.equal(resolveRoleHome('student'), '/discover')
  assert.equal(resolveRoleHome('agent'), '/agent')
  assert.equal(resolveRoleHome('admin'), '/admin')
})

test('isRoleAuthorized grants access only when currentRole matches allowedRole', () => {
  assert.equal(isRoleAuthorized('student', 'student'), true)
  assert.equal(isRoleAuthorized('agent', 'agent'), true)
  assert.equal(isRoleAuthorized('admin', 'admin'), true)
  assert.equal(isRoleAuthorized('student', 'agent'), false)
  assert.equal(isRoleAuthorized('agent', 'admin'), false)
  assert.equal(isRoleAuthorized(undefined, 'student'), false)
  assert.equal(isRoleAuthorized(null, 'admin'), false)
})

test('buildProfileMenuItems returns role-scoped navigation without admin role switch', () => {
  const studentItems = buildProfileMenuItems('student')
  assert.deepEqual(
    studentItems.map((item) => item.href),
    ['/onboarding/student', '/match', '/discover']
  )

  const agentItems = buildProfileMenuItems('agent')
  assert.deepEqual(
    agentItems.map((item) => item.href),
    ['/agent/profile', '/agent', '/agent/listings', '/agent/billing']
  )

  const adminItems = buildProfileMenuItems('admin')
  assert.deepEqual(
    adminItems.map((item) => item.href),
    ['/admin', '/admin/verifications', '/admin/listings']
  )
  assert.equal(
    adminItems.some((item) => item.href === '/onboarding'),
    false
  )

  assert.deepEqual(
    buildProfileMenuItems(undefined).map((item) => item.href),
    ['/onboarding']
  )
})

test('formatProfileInitials and formatUserRoleLabel normalize missing values safely', () => {
  assert.equal(formatProfileInitials('Aina Rahman', 'aina@student.demo'), 'AR')
  assert.equal(formatProfileInitials('  Faizal ', 'faizal@agent.demo'), 'F')
  assert.equal(formatProfileInitials(null, 'nurul@student.demo'), 'N')
  assert.equal(formatProfileInitials(null, null), 'U')

  assert.equal(formatUserRoleLabel('student'), 'Student')
  assert.equal(formatUserRoleLabel('agent'), 'Property Agent')
  assert.equal(formatUserRoleLabel('admin'), 'Admin')
  assert.equal(formatUserRoleLabel(null), 'Account')
})

test('shouldHoldOnboardingGate blocks role chooser while loading or locked/admin', () => {
  assert.equal(
    shouldHoldOnboardingGate({ isMePending: true, isMeError: false, role: null, roleLocked: false }),
    true
  )
  assert.equal(
    shouldHoldOnboardingGate({ isMePending: false, isMeError: false, role: 'student', roleLocked: true }),
    true
  )
  assert.equal(
    shouldHoldOnboardingGate({ isMePending: false, isMeError: false, role: 'admin', roleLocked: false }),
    true
  )
  assert.equal(
    shouldHoldOnboardingGate({ isMePending: false, isMeError: true, role: null, roleLocked: false }),
    false
  )
  assert.equal(
    shouldHoldOnboardingGate({ isMePending: false, isMeError: false, role: 'student', roleLocked: false }),
    false
  )
})

test('resolvePreferredFullName prefers profile full_name then Clerk name fallback', () => {
  assert.equal(
    resolvePreferredFullName({
      profileFullName: 'Aina Zulkifli',
      clerkFullName: 'Siti Rahman',
      clerkFirstName: 'Siti',
      clerkLastName: 'Rahman',
    }),
    'Aina Zulkifli'
  )
  assert.equal(
    resolvePreferredFullName({
      profileFullName: '  ',
      clerkFullName: '  Siti Rahman ',
      clerkFirstName: 'Siti',
      clerkLastName: 'Rahman',
    }),
    'Siti Rahman'
  )
  assert.equal(
    resolvePreferredFullName({
      profileFullName: null,
      clerkFullName: null,
      clerkFirstName: 'Siti',
      clerkLastName: 'Rahman',
    }),
    'Siti Rahman'
  )
  assert.equal(
    resolvePreferredFullName({
      profileFullName: null,
      clerkFullName: null,
      clerkFirstName: null,
      clerkLastName: null,
    }),
    ''
  )
})
