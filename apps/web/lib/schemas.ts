import { z } from 'zod'

export const PG_INT4_MAX = 2_147_483_647

export const GenderPolicySchema = z.enum(['any', 'female', 'male'])

export type GenderPolicy = z.infer<typeof GenderPolicySchema>

export const GENDER_POLICY_LABELS: Record<GenderPolicy, string> = {
  any: 'Any gender',
  female: 'Female only',
  male: 'Male only',
}

export const ListingFormStep1Schema = z.object({
  property_name: z.string().min(1, 'Property name is required'),
  area: z.string().min(1, 'Area is required'),
})

export const ListingFormStep2Schema = z.object({
  unit_name: z.string().min(1, 'Unit name is required'),
  rent_sen: z.number().int().positive('Rent must be positive').max(PG_INT4_MAX, 'Rent exceeds maximum limit'),
  deposit_months: z.number().int().min(1, 'Deposit must be at least 1 month').max(PG_INT4_MAX, 'Deposit exceeds maximum limit'),
  available_from: z.string().date('Invalid date'),
  min_lease_months: z.number().int().min(1, 'Minimum lease must be at least 1 month').max(PG_INT4_MAX, 'Lease exceeds maximum limit'),
  gender_policy: GenderPolicySchema,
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
  rent_sen: z.number().int().nonnegative('Rent must be non-negative').max(PG_INT4_MAX, 'Rent exceeds maximum limit'),
  deposit_sen: z.number().int().nonnegative('Deposit must be non-negative').max(PG_INT4_MAX, 'Deposit exceeds maximum limit'),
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

export const UniversityTypeSchema = z.enum(['public', 'private', 'foreign_branch'])

export type UniversityType = z.infer<typeof UniversityTypeSchema>

export const UniversityOutSchema = z.object({
  id: z.string(),
  name: z.string(),
  short_name: z.string().nullable(),
  type: UniversityTypeSchema,
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
})

export type UniversityOut = z.infer<typeof UniversityOutSchema>

export const UniversityListSchema = z.array(UniversityOutSchema)


export const MeOutSchema = z.object({
  id: z.string(),
  role: z.enum(['student', 'agent', 'admin']),
  email: z.string(),
  status: z.enum(['active', 'suspended', 'deleted']),
  role_locked: z.boolean().default(false),
})

export type MeOut = z.infer<typeof MeOutSchema>

export const RoleSelectSchema = z.object({
  role: z.enum(['student', 'agent']),
})

export type RoleSelect = z.infer<typeof RoleSelectSchema>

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
  gender_policy: GenderPolicySchema,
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
    full_name: z.string().trim().max(120).nullable().optional(),
    university: z.string().max(120).nullable().optional(),
    budget_min: z.number().int().nonnegative().max(PG_INT4_MAX).nullable().optional(),
    budget_max: z.number().int().nonnegative().max(PG_INT4_MAX).nullable().optional(),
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
  full_name: z.string().nullable().optional(),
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

export const AgentProfileOutSchema = z.object({
  user_id: z.string(),
  display_name: z.string().nullable().optional(),
  agency_name: z.string().nullable().optional(),
  ren_number: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  whatsapp: z.string().nullable().optional(),
  office_hours: z.string().nullable().optional(),
  phone_enabled: z.boolean(),
  whatsapp_enabled: z.boolean(),
  email_enabled: z.boolean(),
  contact_enabled: z.boolean(),
  verified_at: z.string().nullable().optional(),
  response_time_minutes: z.number().int().nonnegative(),
  updated_at: z.string(),
})

export type AgentProfileOut = z.infer<typeof AgentProfileOutSchema>

export const AgentProfileUpdateSchema = z.object({
  display_name: z.string().trim().max(120).nullable().optional(),
  agency_name: z.string().trim().max(160).nullable().optional(),
  ren_number: z.string().trim().max(40).nullable().optional(),
  phone: z.string().trim().max(32).nullable().optional(),
  whatsapp: z.string().trim().max(32).nullable().optional(),
  office_hours: z.string().trim().max(120).nullable().optional(),
  phone_enabled: z.boolean().optional(),
  whatsapp_enabled: z.boolean().optional(),
  email_enabled: z.boolean().optional(),
  contact_enabled: z.boolean().optional(),
  response_time_minutes: z.number().int().min(0).max(10080).optional(),
})

export type AgentProfileUpdate = z.infer<typeof AgentProfileUpdateSchema>

export const AgentDashboardOutSchema = z.object({
  published_count: z.number().int().nonnegative(),
  draft_count: z.number().int().nonnegative(),
  listing_limit: z.number().int().nonnegative(),
})

export type AgentDashboardOut = z.infer<typeof AgentDashboardOutSchema>

export const PropertyCreateSchema = z.object({
  area: z.string().trim().min(1).max(120),
  public_address: z.string().trim().min(1).max(255),
  address_private: z.string().trim().min(1).max(255),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
})

export type PropertyCreate = z.infer<typeof PropertyCreateSchema>

export const PropertyUpdateSchema = z.object({
  area: z.string().trim().min(1).max(120).optional(),
  public_address: z.string().trim().min(1).max(255).optional(),
  address_private: z.string().trim().min(1).max(255).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
})

export type PropertyUpdate = z.infer<typeof PropertyUpdateSchema>

export const GeocodeResultOutSchema = z.object({
  label: z.string(),
  area: z.string(),
  public_address: z.string(),
  lat: z.number(),
  lng: z.number(),
})

export type GeocodeResultOut = z.infer<typeof GeocodeResultOutSchema>

export const GeocodeListSchema = z.array(GeocodeResultOutSchema)

export const PropertyOutSchema = z.object({
  id: z.string(),
  agent_id: z.string(),
  area: z.string(),
  public_address: z.string().nullable().optional(),
  address_private: z.string().nullable().optional(),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
  verified: z.boolean(),
  created_at: z.string(),
})

export type PropertyOut = z.infer<typeof PropertyOutSchema>

export const UnitCreateSchema = z.object({
  property_id: z.string().min(1).max(48),
  title: z.string().trim().min(1).max(160),
  rent_sen: z.number().int().positive().max(PG_INT4_MAX, 'Rent exceeds maximum limit'),
  deposit_months: z.number().int().nonnegative().max(PG_INT4_MAX, 'Deposit exceeds maximum limit').default(2),
  available_from: z.string().date('Invalid date'),
  min_lease_months: z.number().int().min(1).max(PG_INT4_MAX, 'Lease exceeds maximum limit').default(12),
  gender_policy: GenderPolicySchema.default('any'),
  room_type: z.string().trim().max(32).nullable().optional(),
  amenities: z.array(z.string().trim().min(1).max(64)).max(32).default([]),
})

export type UnitCreate = z.infer<typeof UnitCreateSchema>

export const UnitUpdateSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  rent_sen: z.number().int().positive().max(PG_INT4_MAX, 'Rent exceeds maximum limit').optional(),
  deposit_months: z.number().int().nonnegative().max(PG_INT4_MAX, 'Deposit exceeds maximum limit').optional(),
  available_from: z.string().date('Invalid date').optional(),
  min_lease_months: z.number().int().min(1).max(PG_INT4_MAX, 'Lease exceeds maximum limit').optional(),
  gender_policy: GenderPolicySchema.optional(),
  room_type: z.string().trim().max(32).nullable().optional(),
  amenities: z.array(z.string().trim().min(1).max(64)).max(32).optional(),
})

export type UnitUpdate = z.infer<typeof UnitUpdateSchema>

export const UnitOutSchema = z.object({
  id: z.string(),
  property_id: z.string(),
  title: z.string().nullable().optional(),
  rent_sen: z.number().int().nonnegative(),
  deposit_months: z.number().int().nonnegative(),
  available_from: z.string(),
  min_lease_months: z.number().int().positive(),
  gender_policy: GenderPolicySchema,
  room_type: z.string().nullable().optional(),
  status: z.enum(['draft', 'published', 'paused', 'rented', 'archived']),
  amenities: z.array(z.string()),
  photos: z.array(PhotoOutSchema),
  created_at: z.string(),
})

export type UnitOut = z.infer<typeof UnitOutSchema>

export const AgentUnitOutSchema = UnitOutSchema.extend({
  public_address: z.string().nullable().optional(),
  area: z.string(),
})

export type AgentUnitOut = z.infer<typeof AgentUnitOutSchema>

export const AgentUnitsPageSchema = z.object({
  data: z.array(AgentUnitOutSchema),
  next_cursor: z.string().nullable().optional(),
})

export type AgentUnitsPage = z.infer<typeof AgentUnitsPageSchema>

export const PhotoCreateSchema = z.object({
  url: z
    .string()
    .trim()
    .url()
    .max(500)
    .refine(
      (value) => value.startsWith('https://') || value.startsWith('http://'),
      'Photo URL must use http or https'
    ),
  position: z.number().int().nonnegative().max(PG_INT4_MAX),
})

export const PublishUnitOutSchema = z.object({
  status: z.literal('published'),
  used: z.number().int().nonnegative(),
  limit: z.number().int().nonnegative(),
})

export type PublishUnitOut = z.infer<typeof PublishUnitOutSchema>

export const InquiryMessageOutSchema = z.object({
  message_id: z.string(),
  sender_role: z.enum(['student', 'agent']),
  sender_name: z.string(),
  body: z.string(),
  created_at: z.string(),
})

export type InquiryMessageOut = z.infer<typeof InquiryMessageOutSchema>

export const InquiryMessageCreateSchema = z.object({
  body: z.string().trim().min(1, 'Enter a reply message').max(1000),
})

export type InquiryMessageCreate = z.infer<typeof InquiryMessageCreateSchema>

export const AgentInquiryOutSchema = z.object({
  inquiry_id: z.string(),
  unit_id: z.string(),
  unit_title: z.string().nullable().optional(),
  rent_sen: z.number().int().nonnegative(),
  student_id: z.string(),
  student_name: z.string().nullable().optional(),
  student_university: z.string().nullable().optional(),
  intent: z.string(),
  message: z.string().nullable().optional(),
  status: z.enum(['open', 'quoted', 'closed']),
  created_at: z.string(),
  quote_id: z.string().nullable().optional(),
  quote_status: z.enum(['sent', 'accepted', 'declined', 'expired']).nullable().optional(),
  messages: z.array(InquiryMessageOutSchema).default([]),
})

export type AgentInquiryOut = z.infer<typeof AgentInquiryOutSchema>

export const AgentInquiriesPageSchema = z.object({
  data: z.array(AgentInquiryOutSchema),
  next_cursor: z.string().nullable().optional(),
})

export const AgentQuotaOutSchema = z.object({
  plan_id: z.string(),
  quote_allowance: z.number().int().nonnegative(),
  credits_used: z.number().int().nonnegative(),
  credits_remaining: z.number().int().nonnegative(),
})

export type AgentQuotaOut = z.infer<typeof AgentQuotaOutSchema>

export const QuoteCreateSchema = z.object({
  rent_sen: z.number().int().positive('Rent must be positive').max(PG_INT4_MAX, 'Rent exceeds maximum limit'),
  deposit_sen: z.number().int().nonnegative('Deposit must be non-negative').max(PG_INT4_MAX, 'Deposit exceeds maximum limit'),
  move_in: z.string().date('Invalid date').nullable().optional(),
  includes: z.array(z.string().trim().min(1)).max(20).default([]),
  expires_in_hours: z.number().int().min(1).max(168).default(72),
  note: z.string().trim().max(1000).nullable().optional(),
})

export type QuoteCreate = z.infer<typeof QuoteCreateSchema>

export const QuoteOutSchema = z.object({
  quote_id: z.string(),
  inquiry_id: z.string(),
  status: z.enum(['sent', 'accepted', 'declined', 'expired']),
  rent_sen: z.number().int().nonnegative(),
  deposit_sen: z.number().int().nonnegative(),
  move_in: z.string().nullable().optional(),
  includes: z.array(z.string()),
  note: z.string().nullable().optional(),
  expires_at: z.string(),
  created_at: z.string(),
  credits_remaining: z.number().int().nonnegative(),
})

export type QuoteOut = z.infer<typeof QuoteOutSchema>

export const ContactRequestOutSchema = z.object({
  request_id: z.string(),
  status: z.enum(['new', 'contacted', 'closed']),
  unit_id: z.string(),
  unit_title: z.string().nullable().optional(),
  rent_sen: z.number().int().nonnegative(),
  share_phone: z.boolean(),
  student_name: z.string().nullable().optional(),
  student_university: z.string().nullable().optional(),
  student_phone: z.string().nullable().optional(),
  created_at: z.string(),
  contacted_at: z.string().nullable().optional(),
  closed_at: z.string().nullable().optional(),
})

export type ContactRequestOut = z.infer<typeof ContactRequestOutSchema>

export const ContactRequestsPageSchema = z.object({
  data: z.array(ContactRequestOutSchema),
  next_cursor: z.string().nullable().optional(),
})

export const ContactStatusUpdateSchema = z.object({
  status: z.enum(['contacted', 'closed']),
})

export const ContactStatusOutSchema = z.object({
  request_id: z.string(),
  status: z.enum(['new', 'contacted', 'closed']),
  contacted_at: z.string().nullable().optional(),
  closed_at: z.string().nullable().optional(),
})

export const BillingPlanOutSchema = z.object({
  plan_id: z.string(),
  listing_limit: z.number().int().nonnegative(),
  used: z.number().int().nonnegative(),
  quote_allowance: z.number().int().nonnegative(),
})

export type BillingPlanOut = z.infer<typeof BillingPlanOutSchema>

export const AgentVerificationOutSchema = z.object({
  user_id: z.string(),
  email: z.string(),
  display_name: z.string().nullable().optional(),
  agency_name: z.string().nullable().optional(),
  ren_number: z.string().nullable().optional(),
  verified_at: z.string().nullable().optional(),
})

export type AgentVerificationOut = z.infer<typeof AgentVerificationOutSchema>

export const AgentVerificationsPageSchema = z.object({
  data: z.array(AgentVerificationOutSchema),
  next_cursor: z.string().nullable().optional(),
})

export const VerificationDecisionInSchema = z.object({
  approved: z.boolean(),
  note: z.string().trim().max(500).nullable().optional(),
})

export const AdminListingOutSchema = z.object({
  id: z.string(),
  title: z.string().nullable().optional(),
  area: z.string(),
  status: z.enum(['draft', 'published', 'paused', 'rented', 'archived']),
  rent_sen: z.number().int().nonnegative(),
  agent_id: z.string(),
})

export type AdminListingOut = z.infer<typeof AdminListingOutSchema>

export const AdminListingsPageSchema = z.object({
  data: z.array(AdminListingOutSchema),
  next_cursor: z.string().nullable().optional(),
})

export const ListingModerationInSchema = z.object({
  status: z.enum(['paused', 'published', 'archived']),
  note: z.string().trim().max(500).nullable().optional(),
})

export const StudentQuoteOutSchema = z.object({
  quote_id: z.string(),
  status: z.enum(['sent', 'accepted', 'declined', 'expired']),
  rent_sen: z.number().int().nonnegative(),
  deposit_sen: z.number().int().nonnegative(),
  move_in: z.string().nullable().optional(),
  includes: z.array(z.string()),
  note: z.string().nullable().optional(),
  expires_at: z.string(),
  created_at: z.string(),
})

export type StudentQuoteOut = z.infer<typeof StudentQuoteOutSchema>

export const StudentInquiryItemSchema = z.object({
  inquiry_id: z.string(),
  unit_id: z.string(),
  unit_title: z.string().nullable().optional(),
  unit_area: z.string().nullable().optional(),
  unit_rent_sen: z.number().int().nonnegative(),
  agent_id: z.string(),
  agent_name: z.string().nullable().optional(),
  intent: z.string(),
  message: z.string().nullable().optional(),
  status: z.enum(['open', 'quoted', 'closed']),
  created_at: z.string(),
  quote: StudentQuoteOutSchema.nullable(),
  messages: z.array(InquiryMessageOutSchema).default([]),
})

export type StudentInquiryItem = z.infer<typeof StudentInquiryItemSchema>

export const StudentInquiriesPageSchema = z.object({
  data: z.array(StudentInquiryItemSchema),
  next_cursor: z.string().nullable().optional(),
})

export type StudentInquiriesPage = z.infer<typeof StudentInquiriesPageSchema>

export const UnitRoommateOutSchema = z.object({
  student_id: z.string(),
  first_name: z.string().nullable().optional(),
  university: z.string(),
  same_university: z.boolean(),
  budget_fits_unit: z.boolean(),
  passes_strict_filters: z.boolean(),
  score: z.number().int().min(0).max(100),
  band: z.enum(['strong', 'good', 'stretch']),
  breakdown: z.record(z.number().int()),
  budget_min_sen: z.number().int().nonnegative(),
  budget_max_sen: z.number().int().nonnegative(),
  move_in_date: z.string(),
  lease_months: z.number().int().positive(),
  nationality: z.string().nullable().optional(),
  languages: z.array(z.string()).default([]),
  hobbies: z.array(z.string()).default([]),
  shared_languages: z.array(z.string()).default([]),
  shared_hobbies: z.array(z.string()).default([]),
  sleep: z.string().nullable().optional(),
  cleanliness: z.number().int().min(1).max(5).nullable().optional(),
  smoking: z.boolean().nullable().optional(),
  match_reasons: z.array(z.string()).default([]),
})

export type UnitRoommateOut = z.infer<typeof UnitRoommateOutSchema>

export const UnitRoommatesOutSchema = z.object({
  unit_id: z.string(),
  unit_title: z.string().nullable().optional(),
  gender_policy: GenderPolicySchema,
  profile_ready: z.boolean(),
  missing_fields: z.array(z.string()).default([]),
  total_matches: z.number().int().nonnegative().default(0),
  roommates: z.array(UnitRoommateOutSchema).default([]),
})

export type UnitRoommatesOut = z.infer<typeof UnitRoommatesOutSchema>
