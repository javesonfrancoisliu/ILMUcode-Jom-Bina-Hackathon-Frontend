/**
 * QuoteSheet - Form to send a quote to a student inquiry
 * P4 component
 */

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatMoney, parseMoney } from '@/lib/utils'

interface QuoteSheetProps {
  inquiry?: {
    id: string
    unit_name: string
    student_name: string
  }
  onSubmit?: (data: QuoteFormData) => Promise<void>
  isOpen?: boolean
  onClose?: () => void
}

interface QuoteFormData {
  rent_sen: number
  deposit_sen: number
  move_in: string
  includes: string[]
  expires_in_hours: number
  note: string
}

export function QuoteSheet({
  inquiry,
  onSubmit,
  isOpen = false,
  onClose,
}: QuoteSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<QuoteFormData>({
    rent_sen: 0,
    deposit_sen: 0,
    move_in: new Date().toISOString().split('T')[0],
    includes: [],
    expires_in_hours: 72,
    note: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!onSubmit) return

    setIsSubmitting(true)
    try {
      await onSubmit(formData)
      setFormData({
        rent_sen: 0,
        deposit_sen: 0,
        move_in: new Date().toISOString().split('T')[0],
        includes: [],
        expires_in_hours: 72,
        note: '',
      })
      onClose?.()
    } catch (error) {
      console.error('Failed to submit quote:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen || !inquiry) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-h3">Send Quote</CardTitle>
          <p className="text-sm text-text-secondary mt-2">
            For {inquiry.student_name} · {inquiry.unit_name}
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Rent */}
            <div>
              <Label htmlFor="rent">Rent (RM)</Label>
              <Input
                id="rent"
                type="number"
                step="0.01"
                min="0"
                value={formData.rent_sen / 100}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    rent_sen: parseMoney(e.target.value),
                  })
                }
                className="mt-2"
              />
            </div>

            {/* Deposit */}
            <div>
              <Label htmlFor="deposit">Deposit (RM)</Label>
              <Input
                id="deposit"
                type="number"
                step="0.01"
                min="0"
                value={formData.deposit_sen / 100}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    deposit_sen: parseMoney(e.target.value),
                  })
                }
                className="mt-2"
              />
            </div>

            {/* Move-in Date */}
            <div>
              <Label htmlFor="move-in">Move-in Date</Label>
              <Input
                id="move-in"
                type="date"
                value={formData.move_in}
                onChange={(e) =>
                  setFormData({ ...formData, move_in: e.target.value })
                }
                className="mt-2"
              />
            </div>

            {/* Expiration */}
            <div>
              <Label htmlFor="expires">Expires In (hours)</Label>
              <Input
                id="expires"
                type="number"
                min="1"
                value={formData.expires_in_hours}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    expires_in_hours: parseInt(e.target.value) || 72,
                  })
                }
                className="mt-2"
              />
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor="note">Additional Notes</Label>
              <Textarea
                id="note"
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                placeholder="Any additional details..."
                className="mt-2"
                rows={3}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
              >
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
