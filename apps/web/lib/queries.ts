/**
 * Query Keys - Single source of truth for TanStack Query
 * Owned by P3, used by both P3 and P4
 * 
 * Rules:
 * - Never hardcode query keys in components
 * - Always use these keys for invalidation
 * - Both P3 and P4 must use the same keys
 */

export const qk = {
  // Authentication
  auth: {
    me: () => ['auth', 'me'] as const,
  },

  // Student profile
  student: {
    profile: () => ['student', 'profile'] as const,
  },

  // Units / Listings (public)
  units: {
    all: (filters?: Record<string, any>) => ['units', filters || {}] as const,
    detail: (id: string) => ['units', id] as const,
    saved: () => ['units', 'saved'] as const,
  },

  // Agent dashboard
  agent: {
    dashboard: () => ['agent', 'dashboard'] as const,
    units: (filters?: Record<string, any>) => ['agent', 'units', filters || {}] as const,
    inquiries: () => ['agent', 'inquiries'] as const,
    contactRequests: (status?: string) => ['agent', 'contacts', status || 'all'] as const,
    quota: () => ['agent', 'quota'] as const,
  },

  // Match & bundles
  match: {
    runs: (id: string) => ['match', 'runs', id] as const,
    bundle: (id: string) => ['match', 'bundle', id] as const,
  },

  // Admin
  admin: {
    verifications: (status?: string) => ['admin', 'verifications', status || 'pending'] as const,
    listings: (flagged?: boolean) => ['admin', 'listings', flagged ? 'flagged' : 'all'] as const,
  },
}

export default qk
