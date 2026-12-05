'use client'

import { useEffect, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import {
  AlertCircle,
  BadgeCheck,
  Clock,
  LockKeyhole,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ApiError, api } from '@/lib/api'
import { buildMailtoHref, buildTelHref, buildWhatsAppHref } from '@/lib/match-helpers'
import { ContactCardSchema, type BundleResult, type ContactCard } from '@/lib/schemas'

export function ContactRevealSheet({
  unitId,
  unitTitle,
  agent,
}: {
  unitId: string
  unitTitle?: string | null
  agent: BundleResult['agent']
}) {
  const [sharePhone, setSharePhone] = useState(false)
  const [revealedCard, setRevealedCard] = useState<ContactCard | null>(null)
  const [errorText, setErrorText] = useState<string | null>(null)
  const activeUnitIdRef = useRef(unitId)
  activeUnitIdRef.current = unitId

  useEffect(() => {
    setRevealedCard(null)
    setErrorText(null)
    setSharePhone(false)
  }, [unitId])

  const revealMutation = useMutation({
    mutationFn: async (vars: { targetUnitId: string; shouldSharePhone: boolean }) => {
      const payload = await api<ContactCard>(
        `/units/${encodeURIComponent(vars.targetUnitId)}/contact-request`,
        {
          method: 'POST',
          body: JSON.stringify({ share_phone: vars.shouldSharePhone }),
        }
      )
      return { targetUnitId: vars.targetUnitId, card: ContactCardSchema.parse(payload) }
    },
    onSuccess: ({ targetUnitId, card }) => {
      if (activeUnitIdRef.current !== targetUnitId) return
      setRevealedCard(card)
      setErrorText(null)
    },
    onError: (err, vars) => {
      if (activeUnitIdRef.current !== vars.targetUnitId) return
      if (err instanceof ApiError) {
        setErrorText(
          err.body.trace_id
            ? `${err.body.message} (Trace ID: ${err.body.trace_id})`
            : err.body.message
        )
        return
      }
      setErrorText('Unable to reveal agent contact right now.')
    },
  })

  const telHref = buildTelHref(revealedCard?.phone)
  const whatsappHref = buildWhatsAppHref(revealedCard?.whatsapp, unitTitle)
  const mailtoHref = buildMailtoHref(revealedCard?.email)

  return (
    <div className="bg-surface-elevated border border-outline rounded-xl p-2xl shadow-card space-y-lg sticky top-24">
      <div className="flex items-start justify-between gap-sm">
        <div>
          <p className="text-label-md text-on-surface-variant">Property agent</p>
          <h2 className="text-title-lg text-on-surface">
            {revealedCard?.agency || agent.agency || agent.name || 'RentAja Partner'}
          </h2>
          {(revealedCard?.agent_name || agent.name) && (
            <p className="text-body-sm text-on-surface-variant">
              {revealedCard?.agent_name || agent.name}
              {revealedCard?.ren ? ` · ${revealedCard.ren}` : ''}
            </p>
          )}
        </div>

        {agent.verified ? (
          <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-mint text-on-mint text-label-md shrink-0">
            <BadgeCheck className="w-4 h-4 text-primary" aria-hidden="true" />
            Verified
          </span>
        ) : (
          <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-surface border border-outline text-label-md shrink-0">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Agent
          </span>
        )}
      </div>

      {agent.response_time && (
        <p className="text-body-sm text-on-surface-variant flex items-center gap-xs">
          <Clock className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          Typical response time: {agent.response_time}
        </p>
      )}

      {!revealedCard ? (
        <div className="space-y-md pt-xs border-t border-outline-variant">
          <div className="rounded-lg bg-surface border border-outline p-md flex items-start gap-sm text-body-sm text-on-surface-variant">
            <LockKeyhole className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Contact channels stay hidden until requested (1 reveal per unit every 30 days).
            </span>
          </div>

          <label className="flex items-start gap-sm cursor-pointer text-body-sm text-on-surface">
            <input
              type="checkbox"
              checked={sharePhone}
              onChange={(e) => setSharePhone(e.target.checked)}
              className="w-4 h-4 rounded text-primary mt-0.5"
            />
            <span>Share my phone number so the agent can follow up directly</span>
          </label>

          {errorText && (
            <div
              className="rounded-lg bg-error-container text-on-error-container p-md flex items-start gap-xs text-body-sm"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorText}</span>
            </div>
          )}

          <Button
            type="button"
            size="lg"
            className="w-full"
            isLoading={revealMutation.isPending}
            onClick={() =>
              revealMutation.mutate({ targetUnitId: unitId, shouldSharePhone: sharePhone })
            }
          >
            Request agent contact
          </Button>
        </div>
      ) : (
        <div className="space-y-md pt-md border-t border-outline-variant">
          <div className="rounded-lg bg-mint/40 border border-outline p-md">
            <p className="text-label-md text-primary">Contact channels revealed (no-store)</p>
            {revealedCard.hours && (
              <p className="text-body-sm text-on-surface-variant mt-xs">
                Office hours: {revealedCard.hours}
              </p>
            )}
          </div>

          <div className="space-y-sm">
            {telHref && (
              <a
                href={telHref}
                className="w-full inline-flex items-center justify-center gap-sm min-h-[44px] px-lg rounded-lg bg-primary text-on-primary text-label-lg hover:opacity-90"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call {revealedCard.phone}
              </a>
            )}

            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-sm min-h-[44px] px-lg rounded-lg bg-mint text-on-mint border border-outline text-label-lg hover:bg-mint-hover"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Message on WhatsApp
              </a>
            )}

            {mailtoHref && (
              <a
                href={mailtoHref}
                className="w-full inline-flex items-center justify-center gap-sm min-h-[44px] px-lg rounded-lg bg-surface-elevated text-on-surface border border-outline text-label-lg hover:bg-surface-variant"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                Email {revealedCard.email}
              </a>
            )}

            {!telHref && !whatsappHref && !mailtoHref && (
              <p className="text-body-sm text-on-surface-variant">
                This agent has not enabled direct contact channels yet.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
