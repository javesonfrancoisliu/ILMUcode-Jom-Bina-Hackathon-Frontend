/**
 * Zod Schemas - Mirror of Pydantic schemas on backend
 * Owned by P3
 * Used for client-side validation and type safety
 */

import { z } from 'zod'

// === LISTING SCHEMAS ===

export const ListingFormStep1Schema = z.object({
  property_name: z.string().min(1, 'Property name is required'),
  area: z.string().min(1, 'Area is required'),
})

export const ListingFormStep2Schema = z.object({
  unit_name: z.string().min(1, 'Unit name is required'),
  rent_sen: z.number().int().positive('Rent must be positive'),
  deposit_months: z.number().int().min(1, 'Deposit must be at least 1 month'),
  available_from: z.string().date('Invalid date'),
  min_lease_months: z.number().int().min(1, 'Minimum lease must be at least 1 month'),
  gender_policy: z.enum(['any', 'female_only', 'male_only']),
})

export const ListingFormStep3Schema = z.object({
  amenities: z.array(z.string()),
  house_rules: z.string(),
  photos: z.array(z.object({ url: z.string().url() })).min(3, 'Minimum 3 photos required').max(10, 'Maximum 10 photos'),
})

export const ListingFormSchema = ListingFormStep1Schema.merge(ListingFormStep2Schema).merge(ListingFormStep3Schema)

export type ListingForm = z.infer<typeof ListingFormSchema>
export type ListingFormStep1 = z.infer<typeof ListingFormStep1Schema>
export type ListingFormStep2 = z.infer<typeof ListingFormStep2Schema>
export type ListingFormStep3 = z.infer<typeof ListingFormStep3Schema>

// === QUOTE SCHEMAS ===

export const QuoteFormSchema = z.object({
  rent_sen: z.number().int().nonnegative('Rent must be non-negative'),
  deposit_sen: z.number().int().nonnegative('Deposit must be non-negative'),
  move_in: z.string().date('Invalid date'),
  includes: z.array(z.string()),
  expires_in_hours: z.number().int().min(1, 'Expiration must be at least 1 hour'),
  note: z.string().optional(),
})

export type QuoteForm = z.infer<typeof QuoteFormSchema>

// === ERROR SCHEMAS ===

export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.any()).optional(),
  trace_id: z.string().optional(),
})

export type ApiErrorResponse = z.infer<typeof ApiErrorSchema>

export default {
  ListingFormSchema,
  QuoteFormSchema,
  ApiErrorSchema,
}
