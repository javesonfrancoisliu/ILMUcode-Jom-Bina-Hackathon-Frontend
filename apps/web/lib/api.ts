import { getAuthToken, registerTokenGetter } from './auth.ts'

export { registerTokenGetter }

export interface ApiErrorBody {
  code: string
  message: string
  details?: unknown
  trace_id?: string
}

export class ApiError extends Error {
  status: number
  body: ApiErrorBody

  constructor(status: number, body: ApiErrorBody) {
    super(body.message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

function resolveApiUrl(path: string): string {
  const rawBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
  const baseUrl = rawBase.replace(/\/+$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${baseUrl}/api/v1${normalizedPath}`
}

export async function api<T>(
  path: string,
  init?: RequestInit & { method?: string }
): Promise<T> {
  const url = resolveApiUrl(path)
  const token = await getAuthToken()

  const headers = new Headers(init?.headers || {})
  if (!headers.has('Content-Type') && !(init?.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const res = await fetch(url, {
    ...init,
    method: init?.method || 'GET',
    credentials: 'omit',
    headers,
  })

  const contentType = res.headers.get('content-type')
  const isJson = contentType?.includes('application/json') ?? false

  if (!res.ok) {
    let errorBody: ApiErrorBody = {
      code: 'UNKNOWN_ERROR',
      message: `HTTP ${res.status}`,
      trace_id: res.headers.get('x-trace-id') || undefined,
    }

    if (isJson) {
      try {
        const parsed = (await res.json()) as Partial<ApiErrorBody>
        errorBody = {
          code: parsed.code || errorBody.code,
          message: parsed.message || errorBody.message,
          details: parsed.details,
          trace_id: parsed.trace_id || errorBody.trace_id,
        }
      } catch {
        errorBody = { ...errorBody }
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

  return res.json() as Promise<T>
}
