/**
 * New Listing Page
 */

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'

export default function NewListingPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [formData, setFormData] = useState({
    property_name: '',
    area: '',
    unit_name: '',
    rent_sen:0 ,
    deposit_months: 1,
    available_from: '',
    min_lease_months: 12,
    gender_policy: 'any',
    amenities: [] as string[],
    house_rules: '',
    photos: [] as string[],
  })

  const quota = { used: 4, limit: 5 }

  const handleNext = () => {
    if (step < 3) setStep((step + 1) as 1 | 2 | 3)
  }

  const handlePrevious = () => {
    if (step > 1) setStep((step - 1) as 1 | 2 | 3)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-headline-lg text-on-surface">New Listing</h1>
        <p className="text-on-surface-variant mt-2">Step {step} of 3</p>
      </div>

      {/* Progress */}
      <div className="flex gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 h-1 rounded-full transition-all ${
              i + 1 <= step ? 'bg-primary' : 'bg-border'
            }`}
          />
        ))}
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>
            {step === 1 && 'Property Information'}
            {step === 2 && 'Unit Details'}
            {step === 3 && 'Photos & Amenities'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Property */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <Label>Property Name</Label>
                <Input
                  placeholder="e.g., Sunset Villa"
                  value={formData.property_name}
                  onChange={(e) =>
                    setFormData({ ...formData, property_name: e.target.value })
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Area</Label>
                <Input
                  placeholder="e.g., Bandar Sunway"
                  value={formData.area}
                  onChange={(e) =>
                    setFormData({ ...formData, area: e.target.value })
                  }
                  className="mt-2"
                />
              </div>
            </div>
          )}

          {/* Step 2: Unit */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <Label>Unit Name</Label>
                <Input
                  placeholder="e.g., Room 3"
                  value={formData.unit_name}
                  onChange={(e) =>
                    setFormData({ ...formData, unit_name: e.target.value })
                  }
                  className="mt-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Monthly Rent (RM)</Label>
                  <Input
                    type="number"
                    placeholder="680"
                    min="1"
                    value={formData.rent_sen / 100}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rent_sen: parseInt(e.target.value) * 100 || 0,
                      })
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>Deposit (months)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.deposit_months}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        deposit_months: parseInt(e.target.value) || 1,
                      })
                    }
                    className="mt-2"
                  />
                </div>
              </div>
              <div>
                <Label>Available From</Label>
                <Input
                  type="date"
                  value={formData.available_from}
                  onChange={(e) =>
                    setFormData({ ...formData, available_from: e.target.value })
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Gender Policy</Label>
                <Select
                  value={formData.gender_policy}
                  onChange={(e) =>
                    setFormData({ ...formData, gender_policy: e.target.value })
                  }
                  className="mt-2"
                >
                  <option value="any">Any</option>
                  <option value="female_only">Female Only</option>
                  <option value="male_only">Male Only</option>
                </Select>
              </div>
            </div>
          )}

          {/* Step 3: Photos */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <Label>House Rules</Label>
                <Textarea
                  placeholder="e.g., No smoking, quiet after 11pm"
                  value={formData.house_rules}
                  onChange={(e) =>
                    setFormData({ ...formData, house_rules: e.target.value })
                  }
                  rows={3}
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Photos (minimum 3, maximum 10)</Label>
                <div className="mt-2 p-6 border-2 border-dashed border-outline rounded-lg text-center text-on-surface-variant/70">
                  <p>Photo uploader coming soon</p>
                  <p className="text-sm">{formData.photos.length} / 10 photos</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quota Info */}
      {step === 3 && (
        <div className="bg-surface-variant p-4 rounded-lg">
          <p className="text-sm text-on-surface-variant">
            This unit will be in your {quota.used + 1}/{quota.limit} slots on the Free plan.
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={step === 1}
        >
          ← Back
        </Button>
        <Button variant="ghost">Save Draft</Button>
        {step === 3 ? (
          <Button onClick={() => alert('Publishing... (mocked)')}>Publish</Button>
        ) : (
          <Button onClick={handleNext}>Next →</Button>
        )}
      </div>
    </div>
  )
}
