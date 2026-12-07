export const qk = {
  stats: {
    public: () => ['stats', 'public'] as const,
  },

  universities: {
    list: () => ['universities', 'list'] as const,
  },

  geocode: {
    search: (query: string) => ['geocode', 'search', query] as const,
  },

  auth: {
    me: () => ['auth', 'me'] as const,
  },

  student: {
    profile: () => ['student', 'profile'] as const,
    inquiries: () => ['student', 'inquiries'] as const,
  },

  units: {
    all: (filters?: Record<string, string | number | undefined>) =>
      ['units', filters || {}] as const,
    detail: (id: string) => ['units', id] as const,
    contactRequest: (id: string) => ['units', id, 'contact-request'] as const,
    roommates: (id: string) => ['units', id, 'roommates'] as const,
  },

  agent: {
    profile: () => ['agent', 'profile'] as const,
    dashboard: () => ['agent', 'dashboard'] as const,
    units: (filters?: Record<string, string | number | undefined>) =>
      ['agent', 'units', filters || {}] as const,
    inquiries: () => ['agent', 'inquiries'] as const,
    contactRequests: (status?: string) => ['agent', 'contacts', status || 'all'] as const,
    quota: () => ['agent', 'quota'] as const,
    billing: () => ['agent', 'billing'] as const,
  },

  match: {
    runs: (id: string) => ['match', 'runs', id] as const,
    bundle: (id: string) => ['match', 'bundle', id] as const,
    chat: (sessionId: string) => ['match', 'chat', sessionId] as const,
  },

  admin: {
    verifications: (status?: string) => ['admin', 'verifications', status || 'pending'] as const,
    listings: (flagged?: boolean) => ['admin', 'listings', flagged ? 'flagged' : 'all'] as const,
  },
}
