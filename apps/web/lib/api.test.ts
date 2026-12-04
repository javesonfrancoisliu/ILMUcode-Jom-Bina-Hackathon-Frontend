import test from 'node:test'
import assert from 'node:assert/strict'
import { ApiError, api, registerTokenGetter } from './api.ts'
import { getAuthToken } from './auth.ts'

test('registerTokenGetter attaches Bearer token without cookies', async () => {
  registerTokenGetter(async () => 'jwt_test_token')
  const token = await getAuthToken()
  assert.equal(token, 'jwt_test_token')

  let capturedAuth: string | null = null
  let capturedCredentials: RequestCredentials | undefined
  const originalFetch = globalThis.fetch

  globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers)
    capturedAuth = headers.get('Authorization')
    capturedCredentials = init?.credentials
    return new Response(JSON.stringify({ id: 'u1', role: 'student', email: 'a@b.my', status: 'active' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }) as typeof fetch

  try {
    const me = await api<{ id: string }>('/me')
    assert.equal(me.id, 'u1')
    assert.equal(capturedAuth, 'Bearer jwt_test_token')
    assert.equal(capturedCredentials, 'omit')
  } finally {
    globalThis.fetch = originalFetch
    registerTokenGetter(null)
  }
})

test('api parses backend error envelope into ApiError', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = (async () => {
    return new Response(
      JSON.stringify({
        code: 'LISTING_LIMIT_REACHED',
        message: 'Free tier limit reached.',
        details: { limit: 5 },
        trace_id: 'tr_123',
      }),
      { status: 402, headers: { 'Content-Type': 'application/json' } }
    )
  }) as typeof fetch

  try {
    await assert.rejects(
      () => api('/units/1/publish', { method: 'POST' }),
      (err: unknown) => {
        assert.ok(err instanceof ApiError)
        assert.equal(err.status, 402)
        assert.equal(err.body.code, 'LISTING_LIMIT_REACHED')
        assert.equal(err.body.trace_id, 'tr_123')
        return true
      }
    )
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('getAuthToken propagates tokenGetter failures instead of downgrading to anonymous', async () => {
  registerTokenGetter(async () => {
    throw new Error('Clerk session unavailable')
  })
  try {
    await assert.rejects(() => getAuthToken(), /Clerk session unavailable/)
  } finally {
    registerTokenGetter(null)
  }
})
