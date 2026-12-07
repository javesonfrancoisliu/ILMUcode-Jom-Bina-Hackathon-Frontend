import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextFetchEvent, NextRequest, NextResponse } from 'next/server'
import { CLERK_ROUTES } from '@/lib/auth'

const isProtectedRoute = createRouteMatcher([
  '/onboarding(.*)',
  '/match(.*)',
  '/inbox(.*)',
  '/agent(.*)',
  '/admin(.*)',
])

const clerkHandler = clerkMiddleware(
  async (auth, req) => {
    if (isProtectedRoute(req)) {
      await auth.protect()
    }
  },
  {
    signInUrl: CLERK_ROUTES.signInUrl,
    signUpUrl: CLERK_ROUTES.signUpUrl,
  }
)

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  const hasClerkKeys = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() &&
      process.env.CLERK_SECRET_KEY?.trim()
  )
  if (!hasClerkKeys) {
    if (process.env.NODE_ENV === 'production' && isProtectedRoute(req)) {
      return new NextResponse('Authentication service unavailable', { status: 503 })
    }
    return NextResponse.next()
  }
  return clerkHandler(req, event)
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
