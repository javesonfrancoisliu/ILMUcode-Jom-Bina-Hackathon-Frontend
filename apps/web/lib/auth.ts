let tokenGetter: (() => Promise<string | null>) | null = null

export function registerTokenGetter(getter: (() => Promise<string | null>) | null): void {
  tokenGetter = getter
}

export async function getAuthToken(): Promise<string | null> {
  if (!tokenGetter) {
    return null
  }
  try {
    return await tokenGetter()
  } catch {
    return null
  }
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getAuthToken()
  return Boolean(token)
}

export function isClerkConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim())
}
