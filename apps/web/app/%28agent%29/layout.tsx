/**
 * Agent Layout
 */

import { AppShell } from '@/components/layout/AppShell'

export default function AgentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AppShell role="agent">
      {children}
    </AppShell>
  )
}
