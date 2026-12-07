'use client'

import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { api } from '@/lib/api'
import { formatApiErrorMessage, shouldHydrateAgentProfile } from '@/lib/agent-helpers'
import { qk } from '@/lib/queries'
import {
  AgentProfileOutSchema,
  AgentProfileUpdateSchema,
  type AgentProfileOut,
} from '@/lib/schemas'
import { parseStrictInt } from '@/lib/utils'

interface AgentProfileFormState {
  display_name: string
  agency_name: string
  ren_number: string
  phone: string
  whatsapp: string
  office_hours: string
  response_time_minutes: string
  contact_enabled: boolean
  phone_enabled: boolean
  whatsapp_enabled: boolean
  email_enabled: boolean
}

const INITIAL_FORM_STATE: AgentProfileFormState = {
  display_name: '',
  agency_name: '',
  ren_number: '',
  phone: '',
  whatsapp: '',
  office_hours: '',
  response_time_minutes: '15',
  contact_enabled: true,
  phone_enabled: true,
  whatsapp_enabled: true,
  email_enabled: true,
}

function toAgentProfileFormState(profile: AgentProfileOut): AgentProfileFormState {
  return {
    display_name: profile.display_name || '',
    agency_name: profile.agency_name || '',
    ren_number: profile.ren_number || '',
    phone: profile.phone || '',
    whatsapp: profile.whatsapp || '',
    office_hours: profile.office_hours || '',
    response_time_minutes: String(profile.response_time_minutes ?? 15),
    contact_enabled: profile.contact_enabled,
    phone_enabled: profile.phone_enabled,
    whatsapp_enabled: profile.whatsapp_enabled,
    email_enabled: profile.email_enabled,
  }
}

export default function AgentProfilePage() {
  const queryClient = useQueryClient()
  const hasHydratedRef = useRef(false)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [formState, setFormState] = useState<AgentProfileFormState>(INITIAL_FORM_STATE)

  const profileQuery = useQuery<AgentProfileOut>({
    queryKey: qk.agent.profile(),
    queryFn: async () => {
      const data = await api<unknown>('/me/agent-profile')
      return AgentProfileOutSchema.parse(data)
    },
  })

  const updateMutation = useMutation({
    mutationFn: async () => {
      const responseTimeMinutes = parseStrictInt(formState.response_time_minutes)
      if (
        responseTimeMinutes === null ||
        responseTimeMinutes < 0 ||
        responseTimeMinutes > 1440
      ) {
        throw new Error('Response time must be a whole number between 0 and 1440 minutes.')
      }
      const parsed = AgentProfileUpdateSchema.parse({
        display_name: formState.display_name.trim() || null,
        agency_name: formState.agency_name.trim() || null,
        ren_number: formState.ren_number.trim() || null,
        phone: formState.phone.trim() || null,
        whatsapp: formState.whatsapp.trim() || null,
        office_hours: formState.office_hours.trim() || null,
        response_time_minutes: responseTimeMinutes,
        contact_enabled: formState.contact_enabled,
        phone_enabled: formState.phone_enabled,
        whatsapp_enabled: formState.whatsapp_enabled,
        email_enabled: formState.email_enabled,
      })
      const data = await api<unknown>('/me/agent-profile', {
        method: 'PATCH',
        body: JSON.stringify(parsed),
      })
      return AgentProfileOutSchema.parse(data)
    },
    onSuccess: (updated) => {
      hasHydratedRef.current = true
      setFormState(toAgentProfileFormState(updated))
      setFormError(null)
      setSavedMessage('Agent profile saved.')
      queryClient.setQueryData(qk.agent.profile(), updated)
      queryClient.invalidateQueries({ queryKey: qk.agent.dashboard() })
    },
    onError: (err) => {
      setSavedMessage(null)
      setFormError(formatApiErrorMessage(err))
    },
  })

  useEffect(() => {
    if (
      !profileQuery.data ||
      !shouldHydrateAgentProfile(hasHydratedRef.current, updateMutation.isPending)
    ) {
      return
    }
    hasHydratedRef.current = true
    setFormState(toAgentProfileFormState(profileQuery.data))
  }, [profileQuery.data, updateMutation.isPending])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setSavedMessage(null)
    setFormError(null)
    updateMutation.mutate()
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-headline-lg text-on-surface">Agent Profile</h1>
          <p className="text-on-surface-variant mt-1">
            Control your REN credentials and which channels unlock after student consent
          </p>
        </div>
        {profileQuery.data && (
          <Badge variant={profileQuery.data.verified_at ? 'success' : 'secondary'}>
            {profileQuery.data.verified_at ? (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Verified REN Agent
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Pending Verification
              </span>
            )}
          </Badge>
        )}
      </div>

      {profileQuery.error && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {formatApiErrorMessage(profileQuery.error)}
        </div>
      )}

      {formError && (
        <div role="alert" className="rounded-lg border border-error bg-error-container p-4 text-sm text-error">
          {formError}
        </div>
      )}

      {savedMessage && (
        <div role="status" className="rounded-lg border border-primary/30 bg-mint/40 p-4 text-sm text-primary">
          {savedMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <fieldset disabled={profileQuery.isLoading} className="space-y-6">
          <Card>
          <CardHeader>
            <CardTitle>Agency & REN Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="display_name">Display Name</Label>
                <Input
                  id="display_name"
                  value={formState.display_name}
                  onChange={(e) => setFormState({ ...formState, display_name: e.target.value })}
                  placeholder="Mei Tan"
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="agency_name">Agency Name</Label>
                <Input
                  id="agency_name"
                  value={formState.agency_name}
                  onChange={(e) => setFormState({ ...formState, agency_name: e.target.value })}
                  placeholder="Hana Properties"
                  className="mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ren_number">REN Number</Label>
                <Input
                  id="ren_number"
                  value={formState.ren_number}
                  onChange={(e) => setFormState({ ...formState, ren_number: e.target.value })}
                  placeholder="REN12345"
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="response_time_minutes">Typical Response (minutes)</Label>
                <Input
                  id="response_time_minutes"
                  type="number"
                  min={0}
                  max={10080}
                  value={formState.response_time_minutes}
                  onChange={(e) =>
                    setFormState({ ...formState, response_time_minutes: e.target.value })
                  }
                  className="mt-2"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Channels (Shown Only On Consent)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formState.phone}
                  onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                  placeholder="+60123456789"
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="whatsapp">WhatsApp Number</Label>
                <Input
                  id="whatsapp"
                  value={formState.whatsapp}
                  onChange={(e) => setFormState({ ...formState, whatsapp: e.target.value })}
                  placeholder="+60123456789"
                  className="mt-2"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="office_hours">Office Hours</Label>
              <Input
                id="office_hours"
                value={formState.office_hours}
                onChange={(e) => setFormState({ ...formState, office_hours: e.target.value })}
                placeholder="Mon-Sat 9:00 AM - 6:00 PM"
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <label className="flex items-center gap-2 text-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.contact_enabled}
                  onChange={(e) =>
                    setFormState({ ...formState, contact_enabled: e.target.checked })
                  }
                />
                Allow student contact reveals
              </label>
              <label className="flex items-center gap-2 text-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.phone_enabled}
                  onChange={(e) =>
                    setFormState({ ...formState, phone_enabled: e.target.checked })
                  }
                />
                Share phone number
              </label>
              <label className="flex items-center gap-2 text-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.whatsapp_enabled}
                  onChange={(e) =>
                    setFormState({ ...formState, whatsapp_enabled: e.target.checked })
                  }
                />
                Share WhatsApp link
              </label>
              <label className="flex items-center gap-2 text-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.email_enabled}
                  onChange={(e) =>
                    setFormState({ ...formState, email_enabled: e.target.checked })
                  }
                />
                Share email address
              </label>
            </div>
          </CardContent>
        </Card>

        </fieldset>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={profileQuery.isLoading || updateMutation.isPending}
            isLoading={updateMutation.isPending}
          >
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  )
}
