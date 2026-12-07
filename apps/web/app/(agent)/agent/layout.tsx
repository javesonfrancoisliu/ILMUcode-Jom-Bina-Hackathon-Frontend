import { RoleGate } from '@/components/auth/RoleGate'
import { AppShell } from '@/components/layout/AppShell'

export default function AgentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AppShell role="agent">
      <RoleGate allowedRole="agent">{children}</RoleGate>
    </AppShell>
  )
}
