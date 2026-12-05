import { z } from 'zod'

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
  photos: z
    .array(z.object({ url: z.string().url() }))
    .min(3, 'Minimum 3 photos required')
    .max(10, 'Maximum 10 photos'),
})

export const ListingFormSchema = ListingFormStep1Schema.merge(ListingFormStep2Schema).merge(
  ListingFormStep3Schema
)

export type ListingForm = z.infer<typeof ListingFormSchema>
export type ListingFormStep1 = z.infer<typeof ListingFormStep1Schema>
export type ListingFormStep2 = z.infer<typeof ListingFormStep2Schema>
export type ListingFormStep3 = z.infer<typeof ListingFormStep3Schema>

export const QuoteFormSchema = z.object({
  rent_sen: z.number().int().nonnegative('Rent must be non-negative'),
  deposit_sen: z.number().int().nonnegative('Deposit must be non-negative'),
  move_in: z.string().date('Invalid date'),
  includes: z.array(z.string()),
  expires_in_hours: z.number().int().min(1, 'Expiration must be at least 1 hour'),
  note: z.string().optional(),
})

export type QuoteForm = z.infer<typeof QuoteFormSchema>

export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.any()).optional(),
  trace_id: z.string().optional(),
})

export type ApiErrorResponse = z.infer<typeof ApiErrorSchema>

export const PublicStatsSchema = z.object({
  units_count: z.number().int().nonnegative(),
  agents_count: z.number().int().nonnegative(),
})

export type PublicStats = z.infer<typeof PublicStatsSchema>

export const MeOutSchema = z.object({
  id: z.string(),
  role: z.enum(['student', 'agent', 'admin']),
  email: z.string(),
  status: z.enum(['active', 'suspended']),
})

export type MeOut = z.infer<typeof MeOutSchema>

export const PhotoOutSchema = z.object({
  id: z.string(),
  unit_id: z.string(),
  url: z.string().url(),
  position: z.number().int().nonnegative(),
})

export const PublicAgentSummarySchema = z
  .object({
    name: z.string().nullable(),
    verified: z.boolean(),
  })
  .strict()

export const PublicPropertyOutSchema = z.object({
  id: z.string(),
  public_address: z.string().nullable(),
  area: z.string(),
  lat: z.number().nullable(),
  lng: z.number().nullable(),
  verified: z.boolean(),
})

export const PublicUnitSummarySchema = z.object({
  id: z.string(),
  property_id: z.string(),
  title: z.string().nullable(),
  rent_sen: z.number().int().nonnegative(),
  deposit_months: z.number().int().nonnegative(),
  available_from: z.string(),
  min_lease_months: z.number().int().positive(),
  gender_policy: z.enum(['any', 'female_only', 'male_only']),
  room_type: z.string().nullable(),
  status: z.enum(['draft', 'published', 'paused', 'rented', 'archived']),
  amenities: z.array(z.string()),
  created_at: z.string(),
  property: PublicPropertyOutSchema,
  photos: z.array(PhotoOutSchema),
  agent: PublicAgentSummarySchema,
})

export type PublicUnitSummary = z.infer<typeof PublicUnitSummarySchema>

export const PublicUnitsPageSchema = z.object({
  data: z.array(PublicUnitSummarySchema),
  next_cursor: z.string().nullable().optional(),
})

export type PublicUnitsPage = z.infer<typeof PublicUnitsPageSchema>

export const StudentProfileUpdateSchema = z
  .object({
    university: z.string().max(120).nullable().optional(),
    budget_min: z.number().int().nonnegative().nullable().optional(),
    budget_max: z.number().int().nonnegative().nullable().optional(),
    move_in_date: z.string().date().nullable().optional(),
    lease_months: z.number().int().min(1).max(120).nullable().optional(),
    matchable: z.boolean().optional(),
    phone: z.string().max(32).nullable().optional(),
    bio: z.string().max(2000).nullable().optional(),
    prefs: z.record(z.any()).nullable().optional(),
  })
  .refine(
    (v) =>
      v.budget_min == null ||
      v.budget_max == null ||
      v.budget_min <= v.budget_max,
    { message: 'Minimum budget cannot exceed maximum budget', path: ['budget_max'] }
  )

export type StudentProfileUpdate = z.infer<typeof StudentProfileUpdateSchema>

export const StudentProfileOutSchema = z.object({
  user_id: z.string(),
  university: z.string().nullable(),
  budget_min: z.number().int().nullable(),
  budget_max: z.number().int().nullable(),
  move_in_date: z.string().nullable(),
  lease_months: z.number().int().nullable(),
  matchable: z.boolean(),
  phone: z.string().nullable(),
  bio: z.string().nullable(),
  prefs: z.record(z.any()),
  updated_at: z.string(),
})

export type StudentProfileOut = z.infer<typeof StudentProfileOutSchema>

export const InquiryCreateSchema = z.object({
  unit_id: z.string().min(1).max(48),
  intent: z.string().min(1).max(24).default('ask'),
  message: z.string().max(1000).nullable().optional(),
})

export type InquiryCreate = z.infer<typeof InquiryCreateSchema>

export const InquiryOutSchema = z.object({
  inquiry_id: z.string(),
  unit_id: z.string(),
  unit_title: z.string().nullable().optional(),
  agent_id: z.string(),
  intent: z.string(),
  status: z.enum(['open', 'quoted', 'closed']),
  created_at: z.string(),
})

export type InquiryOut = z.infer<typeof InquiryOutSchema>

export const BundleAgentSummarySchema = z
  .object({
    name: z.string().nullable().optional(),
    agency: z.string().nullable().optional(),
    verified: z.boolean().optional(),
    response_time: z.string().nullable().optional(),
  })
  .strict()

export const BundleResultSchema = z.object({
  bundle_id: z.string(),
  unit_id: z.string(),
  roommate_ids: z.array(z.string()),
  unit_fit: z.number().int(),
  roommate_fit: z.number().int(),
  score: z.number().int(),
  band: z.enum(['strong', 'good', 'stretch']),
  why: z.string(),
  tradeoffs: z.array(z.string()),
  verify_next: z.array(z.string()),
  score_breakdown: z.record(z.number().int()),
  agent: BundleAgentSummarySchema,
})

export type BundleResult = z.infer<typeof BundleResultSchema>

export const MatchRunAcceptedSchema = z.object({
  run_id: z.string(),
  status: z.enum(['queued', 'running', 'complete', 'needs_input', 'no_match', 'failed']),
  reused: z.boolean().default(false),
})

export type MatchRunAccepted = z.infer<typeof MatchRunAcceptedSchema>

export const MatchRunOutSchema = z.object({
  run_id: z.string(),
  status: z.enum(['queued', 'running', 'complete', 'needs_input', 'no_match', 'failed']),
  fallback: z.boolean(),
  steps: z.array(
    z.object({
      label: z.string(),
      state: z.enum(['pending', 'running', 'done', 'skipped', 'failed']),
    })
  ),
  bundles: z.array(BundleResultSchema),
  missing_info: z.array(z.string()),
  error: z.string().nullable().optional(),
  latency_ms: z.number().int().nullable().optional(),
  created_at: z.string(),
  finished_at: z.string().nullable().optional(),
})

export type MatchRunOut = z.infer<typeof MatchRunOutSchema>

export const ContactCardSchema = z.object({
  request_id: z.string(),
  agent_name: z.string().nullable().optional(),
  agency: z.string().nullable().optional(),
  ren: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  whatsapp: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  hours: z.string().nullable().optional(),
  created_at: z.string(),
})

export type ContactCard = z.infer<typeof ContactCardSchema>

export const ContactRequestCreateSchema = z.object({
  share_phone: z.boolean().default(false),
})

export const ChatRequestSchema = z.object({
  message: z.string().trim().min(1, 'Enter a question').max(2000),
  session_id: z.string().max(48).nullable().optional(),
})

export type ChatRequest = z.infer<typeof ChatRequestSchema>

export const ChatReplyOutSchema = z.object({
  session_id: z.string(),
  reply: z.string(),
  suggestions: z.array(z.string()),
  citations: z.array(z.string()),
  fallback: z.boolean(),
})

export type ChatReplyOut = z.infer<typeof ChatReplyOutSchema>

export const ChatMessageOutSchema = z.object({
  message_id: z.string(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  citations: z.array(z.string()),
  created_at: z.string(),
})

export const ChatHistoryOutSchema = z.object({
  session_id: z.string(),
  run_id: z.string(),
  messages: z.array(ChatMessageOutSchema),
})

export type ChatHistoryOut = z.infer<typeof ChatHistoryOutSchema>
