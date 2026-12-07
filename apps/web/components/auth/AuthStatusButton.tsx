'use client'

import { type ReactNode } from 'react'
import Link from 'next/link'
import { useAuth, useClerk, useUser } from '@clerk/nextjs'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { type VariantProps } from 'class-variance-authority'
import { ChevronDown, LogIn, LogOut, Settings, UserRound } from 'lucide-react'
import { useClerkEnabled } from '@/components/providers/Providers'
import { buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { api } from '@/lib/api'
import {
  AUTH_ME_STALE_TIME_MS,
  CLERK_ROUTES,
  buildProfileMenuItems,
  formatProfileInitials,
  formatUserRoleLabel,
  resolveGetStartedHref,
} from '@/lib/auth'
import { cn } from '@/lib/cn'
import { qk } from '@/lib/queries'
import { MeOutSchema } from '@/lib/schemas'

type AuthButtonStyleProps = VariantProps<typeof buttonVariants> & {
  className?: string
}

const DEFAULT_AUTH_BUTTON_PROPS: Required<Pick<AuthButtonStyleProps, 'variant' | 'size' | 'className'>> = {
  variant: 'ghost',
  size: 'sm',
  className: 'hidden sm:inline-flex',
}

function SignInLink({
  variant = DEFAULT_AUTH_BUTTON_PROPS.variant,
  size = DEFAULT_AUTH_BUTTON_PROPS.size,
  className = DEFAULT_AUTH_BUTTON_PROPS.className,
}: AuthButtonStyleProps) {
  return (
    <Link
      href={CLERK_ROUTES.signInUrl}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      <LogIn className="w-4 h-4 mr-sm" />
      Sign in
    </Link>
  )
}

function SignedInProfileMenu() {
  const { user } = useUser()
  const { openUserProfile, signOut } = useClerk()
  const queryClient = useQueryClient()

  const meQuery = useQuery({
    queryKey: qk.auth.me(),
    staleTime: AUTH_ME_STALE_TIME_MS,
    queryFn: async () => MeOutSchema.parse(await api<unknown>('/me')),
    retry: false,
  })

  const handleSignOut = async () => {
    queryClient.clear()
    try {
      await signOut({ redirectUrl: '/' })
    } catch {
      window.location.assign('/')
    }
  }

  const email = meQuery.data?.email || user?.primaryEmailAddress?.emailAddress || ''
  const displayName = user?.fullName || user?.firstName || email.split('@')[0] || 'Account'
  const initials = formatProfileInitials(user?.fullName, email)
  const roleLabel = formatUserRoleLabel(meQuery.data?.role)
  const menuItems = buildProfileMenuItems(meQuery.data?.role)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open profile menu"
          className="inline-flex items-center gap-sm min-h-[40px] pl-1.5 pr-3 py-1 rounded-full border border-outline bg-surface-elevated text-on-surface hover:bg-surface-variant transition-colors active:scale-[0.98]"
        >
          {user?.imageUrl ? (
            <img
              src={user.imageUrl}
              alt={displayName}
              className="w-7 h-7 rounded-full object-cover border border-outline"
            />
          ) : (
            <span className="w-7 h-7 rounded-full bg-primary text-on-primary text-label-sm font-semibold inline-flex items-center justify-center">
              {initials}
            </span>
          )}
          <span className="hidden sm:inline text-label-md font-medium max-w-[120px] truncate">
            {displayName}
          </span>
          <ChevronDown className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64 rounded-xl p-sm shadow-card">
        <DropdownMenuLabel className="px-md py-sm space-y-1">
          <div className="flex items-center justify-between gap-sm">
            <span className="text-title-sm text-on-surface truncate">{displayName}</span>
            <span className="px-sm py-0.5 rounded-full bg-mint text-on-mint text-label-sm shrink-0">
              {roleLabel}
            </span>
          </div>
          {email && (
            <p className="text-body-sm font-normal text-on-surface-variant truncate">{email}</p>
          )}
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {menuItems.map((item) => (
          <DropdownMenuItem key={item.href} asChild className="rounded-lg px-md py-sm">
            <Link href={item.href} className="flex items-center gap-sm w-full">
              <UserRound className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          </DropdownMenuItem>
        ))}

        <DropdownMenuItem
          className="rounded-lg px-md py-sm gap-sm"
          onSelect={() =>
            openUserProfile({
              appearance: {
                elements: {
                  navbarButton__apiKeys: { display: 'none' },
                },
              },
            })
          }
        >
          <Settings className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span>Account settings</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className="rounded-lg px-md py-sm gap-sm text-error focus:text-error"
          onSelect={() => void handleSignOut()}
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ClerkAuthButton(props: AuthButtonStyleProps) {
  const { isSignedIn } = useAuth()
  if (isSignedIn) {
    return <SignedInProfileMenu />
  }
  return <SignInLink {...props} />
}

export function AuthStatusButton(props: AuthButtonStyleProps) {
  const clerkEnabled = useClerkEnabled()
  return clerkEnabled ? <ClerkAuthButton {...props} /> : <SignInLink {...props} />
}

function ClerkGetStartedLink({ className, children }: { className?: string; children: ReactNode }) {
  const { isSignedIn } = useAuth()
  return (
    <Link href={resolveGetStartedHref(isSignedIn)} className={className}>
      {children}
    </Link>
  )
}

export function GetStartedLink({ className, children }: { className?: string; children: ReactNode }) {
  const clerkEnabled = useClerkEnabled()
  return clerkEnabled ? (
    <ClerkGetStartedLink className={className}>{children}</ClerkGetStartedLink>
  ) : (
    <Link href={resolveGetStartedHref(false)} className={className}>
      {children}
    </Link>
  )
}
