import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CLERK_ROUTES,
  createClerkTokenBridge,
  getAuthToken,
  registerTokenGetter,
} from './auth.ts'

test('CLERK_ROUTES enforces same-origin sign-in and post-auth fallbacks', () => {
  assert.equal(CLERK_ROUTES.signInUrl, '/sign-in')
  assert.equal(CLERK_ROUTES.signUpUrl, '/sign-up')
  assert.equal(CLERK_ROUTES.signInFallbackRedirectUrl, '/discover')
  assert.equal(CLERK_ROUTES.signUpFallbackRedirectUrl, '/onboarding/student')
})

test('createClerkTokenBridge resolves after isLoaded flips true and supports StrictMode remount', async () => {
  let tokenValue = 'jwt_initial'
  const bridge = createClerkTokenBridge({
    isLoaded: false,
    getToken: async () => tokenValue,
  })

  registerTokenGetter(bridge.getToken)
  const pendingToken = getAuthToken()

  bridge.updateState({
    isLoaded: true,
    getToken: async () => tokenValue,
  })
  assert.equal(await pendingToken, 'jwt_initial')

  registerTokenGetter(null)
  bridge.dispose()
  assert.equal(await getAuthToken(), null)

  tokenValue = 'jwt_remounted'
  registerTokenGetter(bridge.getToken)
  bridge.updateState({
    isLoaded: true,
    getToken: async () => tokenValue,
  })
  try {
    assert.equal(await getAuthToken(), 'jwt_remounted')
  } finally {
    registerTokenGetter(null)
    bridge.dispose()
  }
})

test('createClerkTokenBridge rejects pending waiters when disposed before load', async () => {
  const bridge = createClerkTokenBridge({
    isLoaded: false,
    getToken: async () => 'never',
  })

  const pending = bridge.getToken()
  bridge.dispose()

  await assert.rejects(() => pending, /unmounted/i)
})
