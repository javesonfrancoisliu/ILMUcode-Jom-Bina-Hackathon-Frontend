/**
 * API Client - Single source of truth for all API calls
 * Owned by P3, used by P4
 */

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: {
      code: string
      message: string
      details?: unknown
      trace_id?: string
    }
  ) {
    super(body.message)
    this.name = 'ApiError'
  }
}

export async function api<T>(
  path: string,
  init?: RequestInit & { method?: string }
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
  const url = new URL(`/api/v1${path}`, baseUrl)

  // Get token from Clerk (placeholder - P3 will implement)
  const token = await getToken()

  const headers = new Headers(init?.headers || {})
  headers.set('Content-Type', 'application/json')
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const res = await fetch(url.toString(), {
    ...init,
    method: init?.method || 'GET',
    headers,
  })

  // Handle non-JSON responses
  const contentType = res.headers.get('content-type')
  const isJson = contentType?.includes('application/json')

  if (!res.ok) {
    let errorBody = {
      code: 'UNKNOWN_ERROR',
      message: `HTTP ${res.status}`,
      trace_id: undefined,
    }

    if (isJson) {
      try {
        errorBody = await res.json()
      } catch {
        // Keep default error body
      }
    }

    throw new ApiError(res.status, errorBody)
  }

  if (res.status === 204) {
    return undefined as T
  }

  if (!isJson) {
    throw new Error(`Expected JSON response, got ${contentType}`)
  }

  return res.json()
}

/**
 * Get auth token from Clerk
 * Placeholder - P3 will implement using Clerk hooks
 */
async function getToken(): Promise<string | null> {
  try {
    // This will be replaced with Clerk's useAuth hook
    // For now, return null and let tests use mocked endpoints
    return null
  } catch {
    return null
  }
}

export default api
