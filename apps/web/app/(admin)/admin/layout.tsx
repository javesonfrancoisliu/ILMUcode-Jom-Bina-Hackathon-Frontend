import { RoleGate } from '@/components/auth/RoleGate'
import { AppShell } from '@/components/layout/AppShell'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AppShell role="admin">
      <RoleGate allowedRole="admin">{children}</RoleGate>
    </AppShell>
  )
}
