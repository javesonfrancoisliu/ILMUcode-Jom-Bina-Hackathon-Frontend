/**
 * AgentCard - Display agent information without contact fields
 * P4 component
 * 
 * IMPORTANT: Never display phone, WhatsApp, or email here.
 * Contact fields only appear after contact-request endpoint.
 */

import { CheckCircle2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface AgentCardProps {
  name: string
  agency?: string
  verified?: boolean
  ren?: string
  responseTime?: string
}

export function AgentCard({
  name,
  agency,
  verified = false,
  ren,
  responseTime,
}: AgentCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Agent Name with Badge */}
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <h3 className="text-base font-semibold text-on-surface flex items-center gap-2">
                {name}
                {verified && (
                  <CheckCircle2 className="h-4 w-4 text-teal flex-shrink-0" />
                )}
              </h3>
              {agency && (
                <p className="text-sm text-on-surface-variant mt-1">{agency}</p>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-2">
            {ren && (
              <div>
                <p className="text-xs text-on-surface-variant/70">License</p>
                <p className="text-sm font-mono text-on-surface">{ren}</p>
              </div>
            )}

            {responseTime && (
              <div>
                <p className="text-xs text-on-surface-variant/70">Typical Response</p>
                <p className="text-sm text-on-surface">{responseTime}</p>
              </div>
            )}
          </div>

          {/* Status */}
          {verified && (
            <Badge variant="success" className="w-fit">
              ✓ Verified Agent
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
