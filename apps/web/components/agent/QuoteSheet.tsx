'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatApiErrorMessage } from '@/lib/agent-helpers'
import { PG_INT4_MAX } from '@/lib/schemas'
import { getLocalTodayIsoDate } from '@/lib/student-prefs'
import { parseMoney, parseStrictInt } from '@/lib/utils'

const INCLUDE_OPTIONS = ['wifi', 'water', 'electricity', 'parking', 'cleaning']

export interface QuoteFormData {
  rent_sen: number
  deposit_sen: number
  move_in: string | null
  includes: string[]
  expires_in_hours: number
  note: string | null
}

interface QuoteSheetProps {
  inquiry?: {
    id: string
    unit_name: string
    student_name: string
    default_rent_sen?: number
  }
  onSubmit?: (data: QuoteFormData) => Promise<void>
  isOpen?: boolean
  onClose?: () => void
}

export function QuoteSheet({
  inquiry,
  onSubmit,
  isOpen = false,
  onClose,
}: QuoteSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rentRm, setRentRm] = useState('')
  const [depositRm, setDepositRm] = useState('')
  const [moveIn, setMoveIn] = useState(() => getLocalTodayIsoDate())
  const [includes, setIncludes] = useState<string[]>(['wifi'])
  const [expiresInHours, setExpiresInHours] = useState('72')
  const [note, setNote] = useState('')

  const inquiryId = inquiry?.id
  const defaultRentSen = inquiry?.default_rent_sen ?? 0

  useEffect(() => {
    if (!isOpen || !inquiryId) return
    setRentRm(defaultRentSen > 0 ? String(Math.round(defaultRentSen / 100)) : '')
    setDepositRm(defaultRentSen > 0 ? String(Math.round((defaultRentSen * 2) / 100)) : '0')
    setMoveIn(getLocalTodayIsoDate())
    setIncludes(['wifi'])
    setExpiresInHours('72')
    setNote('')
    setError(null)
  }, [isOpen, inquiryId, defaultRentSen])

  const toggleInclude = (item: string) => {
    setIncludes((prev) =>
      prev.includes(item) ? prev.filter((tag) => tag !== item) : [...prev, item]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!onSubmit) return
    setError(null)

    const rentSen = parseMoney(rentRm)
    if (!Number.isFinite(rentSen) || rentSen <= 0 || rentSen > PG_INT4_MAX) {
      setError('Enter a valid monthly rent above RM 0.')
      return
    }
    const depositSen = depositRm.trim() === '' ? 0 : parseMoney(depositRm)
    if (!Number.isFinite(depositSen) || depositSen < 0 || depositSen > PG_INT4_MAX) {
      setError('Enter a valid non-negative deposit amount.')
      return
    }
    const parsedExpiry = parseStrictInt(expiresInHours)
    if (parsedExpiry === null || parsedExpiry < 1 || parsedExpiry > 168) {
      setError('Quote validity must be a whole number between 1 and 168 hours.')
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        rent_sen: rentSen,
        deposit_sen: depositSen,
        move_in: moveIn || null,
        includes,
        expires_in_hours: parsedExpiry,
        note: note.trim() || null,
      })
      onClose?.()
    } catch (submitErr) {
      setError(formatApiErrorMessage(submitErr))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen || !inquiry) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="text-title-lg">Send Quote</CardTitle>
          <p className="text-sm text-on-surface-variant mt-2">
            For {inquiry.student_name} · {inquiry.unit_name}
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-sm text-error">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="quote-rent">Rent (RM)</Label>
                <Input
                  id="quote-rent"
                  type="number"
                  step="0.01"
                  min="1"
                  value={rentRm}
                  onChange={(e) => setRentRm(e.target.value)}
                  className="mt-1"
                  required
                />
              </div>
              <div>
                <Label htmlFor="quote-deposit">Deposit (RM)</Label>
                <Input
                  id="quote-deposit"
                  type="number"
                  step="0.01"
                  min="0"
                  value={depositRm}
                  onChange={(e) => setDepositRm(e.target.value)}
                  className="mt-1"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="quote-move-in">Move-in Date</Label>
                <Input
                  id="quote-move-in"
                  type="date"
                  value={moveIn}
                  onChange={(e) => setMoveIn(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="quote-expires">Expires In (hours)</Label>
                <Input
                  id="quote-expires"
                  type="number"
                  min="1"
                  max="168"
                  value={expiresInHours}
                  onChange={(e) => setExpiresInHours(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label>Included</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {INCLUDE_OPTIONS.map((item) => {
                  const selected = includes.includes(item)
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInclude(item)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        selected
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-outline bg-surface text-on-surface-variant'
                      }`}
                    >
                      {item}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <Label htmlFor="quote-note">Additional Notes</Label>
              <Textarea
                id="quote-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Utilities cap, viewing schedule, etc."
                className="mt-1"
                rows={3}
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} isLoading={isSubmitting}>
                Send Quote
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
