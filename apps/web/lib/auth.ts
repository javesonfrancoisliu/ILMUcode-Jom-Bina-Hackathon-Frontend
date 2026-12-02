/**
 * Auth Helpers
 * Owned by P3
 * Wraps Clerk authentication
 */

/**
 * Get the current user's auth token from Clerk
 * Returns null if not authenticated
 * 
 * This is a placeholder - P3 will implement using Clerk hooks
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    // This will be replaced with actual Clerk integration
    const token = null
    return token
  } catch {
    return null
  }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const token = await getAuthToken()
  return !!token
}

export default {
  getAuthToken,
  isAuthenticated,
}
