import test from 'node:test'
import assert from 'node:assert/strict'
import {
  AdminListingOutSchema,
  AgentDashboardOutSchema,
  AgentInquiryOutSchema,
  AgentProfileOutSchema,
  AgentQuotaOutSchema,
  AgentUnitOutSchema,
  AgentVerificationOutSchema,
  BillingPlanOutSchema,
  BundleResultSchema,
  ChatReplyOutSchema,
  ChatRequestSchema,
  ContactCardSchema,
  ContactRequestOutSchema,
  GENDER_POLICY_LABELS,
  GenderPolicySchema,
  InquiryCreateSchema,
  InquiryMessageCreateSchema,
  InquiryMessageOutSchema,
  ListingFormStep2Schema,
  MatchRunAcceptedSchema,
  MeOutSchema,
  PG_INT4_MAX,
  PublicStatsSchema,
  PublicUnitSummarySchema,
  PublishUnitOutSchema,
  QuoteCreateSchema,
  QuoteOutSchema,
  RoleSelectSchema,
  StudentInquiriesPageSchema,
  StudentInquiryItemSchema,
  StudentProfileUpdateSchema,
  StudentQuoteOutSchema,
  UnitCreateSchema,
  UnitRoommatesOutSchema,
  UnitUpdateSchema,
  UniversityListSchema,
} from './schemas.ts'

test('PublicStatsSchema and MeOutSchema parse backend payloads', () => {
  const stats = PublicStatsSchema.parse({ units_count: 11, agents_count: 2 })
  assert.equal(stats.units_count, 11)
  assert.equal(stats.agents_count, 2)

  const me = MeOutSchema.parse({
    id: '01950000-0000-7000-8000-000000000001',
    role: 'student',
    email: 'aina@student.demo',
    status: 'active',
  })
  assert.equal(me.role, 'student')
  const deletedMe = MeOutSchema.parse({
    id: '01950000-0000-7000-8000-000000000002',
    role: 'student',
    email: 'deleted@student.demo',
    status: 'deleted',
  })
  assert.equal(deletedMe.status, 'deleted')
  const suspendedMe = MeOutSchema.parse({
    id: '01950000-0000-7000-8000-000000000003',
    role: 'agent',
    email: 'suspended@agent.demo',
    status: 'suspended',
  })
  assert.equal(suspendedMe.status, 'suspended')
  assert.throws(() =>
    MeOutSchema.parse({
      id: '01950000-0000-7000-8000-000000000004',
      role: 'student',
      email: 'bad@student.demo',
      status: 'unknown',
    })
  )
})

test('PublicUnitSummarySchema parses public unit without contact fields', () => {
  const unit = PublicUnitSummarySchema.parse({
    id: 'unit-1',
    property_id: 'prop-1',
    title: 'Master Room',
    rent_sen: 85000,
    deposit_months: 2,
    available_from: '2026-12-15',
    min_lease_months: 12,
    gender_policy: 'female',
    room_type: 'master',
    status: 'published',
    amenities: ['wifi', 'aircon'],
    created_at: '2026-12-04T00:00:00Z',
    property: {
      id: 'prop-1',
      public_address: 'Jalan Lagoon Selatan',
      area: 'Bandar Sunway',
      lat: 3.067,
      lng: 101.603,
      verified: true,
    },
    photos: [{ id: 'p-1', unit_id: 'unit-1', url: 'https://cdn.example.com/1.jpg', position: 0 }],
    agent: { name: 'Mei', verified: true },
  })
  assert.equal(unit.rent_sen, 85000)
  assert.equal('phone' in unit.agent, false)
  assert.equal('whatsapp' in unit.agent, false)
  assert.equal('email' in unit.agent, false)
  assert.equal(GenderPolicySchema.parse('male'), 'male')
  assert.equal(GENDER_POLICY_LABELS.female, 'Female only')
  assert.throws(() => GenderPolicySchema.parse('female_only'))
  assert.equal(RoleSelectSchema.parse({ role: 'agent' }).role, 'agent')
  assert.equal(RoleSelectSchema.parse({ role: 'student' }).role, 'student')
  assert.throws(() => RoleSelectSchema.parse({ role: 'admin' }))

  const step2 = ListingFormStep2Schema.parse({
    unit_name: 'Room 1',
    rent_sen: 75000,
    deposit_months: 2,
    available_from: '2027-01-10',
    min_lease_months: 12,
    gender_policy: 'female',
  })
  assert.equal(step2.gender_policy, 'female')

  const unitDefault = UnitCreateSchema.parse({
    property_id: 'prp-1',
    title: 'Middle Room',
    rent_sen: 75000,
    available_from: '2027-01-10',
  })
  assert.equal(unitDefault.gender_policy, 'any')

  const unitUpdate = UnitUpdateSchema.parse({ gender_policy: 'male' })
  assert.equal(unitUpdate.gender_policy, 'male')
})

test('StudentProfileUpdateSchema enforces budget_min <= budget_max and InquiryCreateSchema validates unit_id', () => {
  assert.throws(() =>
    StudentProfileUpdateSchema.parse({ budget_min: 100000, budget_max: 70000 })
  )
  const inquiry = InquiryCreateSchema.parse({ unit_id: 'unit-1', intent: 'viewing', message: 'Hi' })
  assert.equal(inquiry.intent, 'viewing')
})

test('Match, chat, and contact card schemas validate backend contracts without leaking PII in bundles', () => {
  const accepted = MatchRunAcceptedSchema.parse({
    run_id: 'run-1',
    status: 'queued',
    reused: false,
  })
  assert.equal(accepted.run_id, 'run-1')

  const bundle = BundleResultSchema.parse({
    bundle_id: 'b-1',
    unit_id: 'u-1',
    roommate_ids: ['s-1'],
    unit_fit: 90,
    roommate_fit: 85,
    score: 88,
    band: 'strong',
    why: 'Within budget and quiet schedule.',
    tradeoffs: ['No parking'],
    verify_next: ['Check electricity split'],
    score_breakdown: { budget: 92, commute: 88 },
    agent: { name: 'Mei', agency: 'Hana Properties', verified: true, response_time: '< 2h' },
  })
  assert.equal('phone' in bundle.agent, false)
  assert.equal('whatsapp' in bundle.agent, false)
  assert.equal('email' in bundle.agent, false)

  const chatReq = ChatRequestSchema.parse({ message: 'Which has shorter walk?', session_id: null })
  assert.equal(chatReq.message, 'Which has shorter walk?')

  const chatReply = ChatReplyOutSchema.parse({
    session_id: 'cs-1',
    reply: 'Bundle A is a 6 min walk.',
    suggestions: ['Compare deposits'],
    citations: ['u-1'],
    fallback: false,
  })
  assert.equal(chatReply.session_id, 'cs-1')

  const card = ContactCardSchema.parse({
    request_id: 'cr-1',
    agent_name: 'Mei',
    agency: 'Hana Properties',
    ren: 'REN12345',
    phone: '+60123456789',
    whatsapp: '+60123456789',
    email: 'mei@agent.demo',
    hours: '9am-6pm',
    created_at: '2026-12-05T00:00:00Z',
  })
  assert.equal(card.request_id, 'cr-1')
})

test('Agent and Admin contract schemas validate backend payloads', () => {
  const profile = AgentProfileOutSchema.parse({
    user_id: 'usr-agent-1',
    display_name: 'Mei Tan',
    agency_name: 'Hana Properties',
    ren_number: 'REN12345',
    phone: '+60123456789',
    whatsapp: '+60123456789',
    office_hours: '9am-6pm',
    phone_enabled: true,
    whatsapp_enabled: true,
    email_enabled: true,
    contact_enabled: true,
    verified_at: '2026-12-05T00:00:00Z',
    response_time_minutes: 15,
    updated_at: '2026-12-05T00:00:00Z',
  })
  assert.equal(profile.ren_number, 'REN12345')

  const dashboard = AgentDashboardOutSchema.parse({
    published_count: 3,
    draft_count: 1,
    listing_limit: 5,
  })
  assert.equal(dashboard.listing_limit, 5)

  const unit = AgentUnitOutSchema.parse({
    id: 'uni-1',
    property_id: 'prp-1',
    title: 'Room 3',
    rent_sen: 68000,
    deposit_months: 2,
    available_from: '2026-12-15',
    min_lease_months: 12,
    gender_policy: 'any',
    room_type: 'middle',
    status: 'draft',
    amenities: ['wifi'],
    photos: [{ id: 'pho-1', unit_id: 'uni-1', url: 'https://res.cloudinary.com/demo/image/upload/1.jpg', position: 0 }],
    created_at: '2026-12-05T00:00:00Z',
    public_address: 'Jalan Lagoon Selatan',
    area: 'Bandar Sunway',
  })
  assert.equal(unit.status, 'draft')

  const published = PublishUnitOutSchema.parse({
    status: 'published',
    used: 4,
    limit: 5,
  })
  assert.equal(published.used, 4)

  const inquiry = AgentInquiryOutSchema.parse({
    inquiry_id: 'inq-1',
    unit_id: 'uni-1',
    unit_title: 'Room 3',
    rent_sen: 68000,
    student_id: 'stu-1',
    student_name: 'Aina',
    student_university: 'Sunway University',
    intent: 'viewing',
    message: 'Is this room available in January?',
    status: 'open',
    created_at: '2026-12-05T00:00:00Z',
    quote_id: null,
    quote_status: null,
  })
  assert.equal(inquiry.status, 'open')

  const quota = AgentQuotaOutSchema.parse({
    plan_id: 'free',
    quote_allowance: 10,
    credits_used: 3,
    credits_remaining: 7,
  })
  assert.equal(quota.credits_remaining, 7)

  const quoteReq = QuoteCreateSchema.parse({
    rent_sen: 68000,
    deposit_sen: 136000,
    move_in: '2026-12-15',
    includes: ['wifi', 'utilities'],
    expires_in_hours: 72,
    note: 'Includes high speed WiFi',
  })
  assert.equal(quoteReq.rent_sen, 68000)

  const quoteOut = QuoteOutSchema.parse({
    quote_id: 'quo-1',
    inquiry_id: 'inq-1',
    status: 'sent',
    rent_sen: 68000,
    deposit_sen: 136000,
    move_in: '2026-12-15',
    includes: ['wifi', 'utilities'],
    note: 'Includes high speed WiFi',
    expires_at: '2026-12-08T00:00:00Z',
    created_at: '2026-12-05T00:00:00Z',
    credits_remaining: 6,
  })
  assert.equal(quoteOut.credits_remaining, 6)

  const contact = ContactRequestOutSchema.parse({
    request_id: 'ctr-1',
    status: 'new',
    unit_id: 'uni-1',
    unit_title: 'Room 3',
    rent_sen: 68000,
    share_phone: true,
    student_name: 'Aina',
    student_university: 'Sunway University',
    student_phone: '+60123456789',
    created_at: '2026-12-05T00:00:00Z',
    contacted_at: null,
    closed_at: null,
  })
  assert.equal(contact.share_phone, true)

  const billing = BillingPlanOutSchema.parse({
    plan_id: 'free',
    listing_limit: 5,
    used: 4,
    quote_allowance: 10,
  })
  assert.equal(billing.listing_limit, 5)

  const verification = AgentVerificationOutSchema.parse({
    user_id: 'usr-agent-1',
    email: 'mei@agent.demo',
    display_name: 'Mei Tan',
    agency_name: 'Hana Properties',
    ren_number: 'REN12345',
    verified_at: null,
  })
  assert.equal(verification.verified_at, null)

  const adminListing = AdminListingOutSchema.parse({
    id: 'uni-1',
    title: 'Room 3',
    area: 'Bandar Sunway',
    status: 'published',
    rent_sen: 68000,
    agent_id: 'usr-agent-1',
  })
  assert.equal(adminListing.area, 'Bandar Sunway')
})

test('UniversityListSchema parses the public directory and rejects unknown types', () => {
  const list = UniversityListSchema.parse([
    { id: 'um', name: 'Universiti Malaya', short_name: 'UM', type: 'public' },
    { id: 'sunway', name: 'Sunway University', short_name: null, type: 'private' },
    { id: 'monash', name: 'Monash University Malaysia', short_name: null, type: 'foreign_branch' },
  ])
  assert.equal(list.length, 3)
  assert.equal(list[1].short_name, null)

  assert.throws(() =>
    UniversityListSchema.parse([{ id: 'x', name: 'X', short_name: null, type: 'unknown' }])
  )
})

test('StudentInquiriesPageSchema parses student inquiries with optional received quotes', () => {
  const quote = StudentQuoteOutSchema.parse({
    quote_id: 'quo-10',
    status: 'sent',
    rent_sen: 85000,
    deposit_sen: 170000,
    move_in: '2027-01-15',
    includes: ['wifi', 'utilities'],
    note: 'Includes 500Mbps fibre Wi-Fi.',
    expires_at: '2026-12-10T00:00:00Z',
    created_at: '2026-12-07T00:00:00Z',
  })
  assert.equal(quote.status, 'sent')

  const quotedInquiry = StudentInquiryItemSchema.parse({
    inquiry_id: 'inq-10',
    unit_id: 'uni-10',
    unit_title: 'Master Room at Lagoon View',
    unit_area: 'Bandar Sunway',
    unit_rent_sen: 85000,
    agent_id: 'agt-1',
    agent_name: 'Mei Tan',
    intent: 'viewing',
    message: 'Can I view this Friday?',
    status: 'quoted',
    created_at: '2026-12-06T12:00:00Z',
    quote,
  })
  assert.equal(quotedInquiry.quote?.quote_id, 'quo-10')

  const page = StudentInquiriesPageSchema.parse({
    data: [
      quotedInquiry,
      {
        inquiry_id: 'inq-11',
        unit_id: 'uni-11',
        unit_title: null,
        unit_area: 'Subang Jaya',
        unit_rent_sen: 65000,
        agent_id: 'agt-2',
        agent_name: null,
        intent: 'ask',
        message: null,
        status: 'open',
        created_at: '2026-12-07T01:00:00Z',
        quote: null,
      },
    ],
    next_cursor: null,
  })
  assert.equal(page.data.length, 2)
  assert.equal(page.data[1].quote, null)

  assert.throws(() =>
    StudentQuoteOutSchema.parse({
      quote_id: 'quo-bad',
      status: 'pending',
      rent_sen: 85000,
      deposit_sen: 170000,
      move_in: null,
      includes: [],
      note: null,
      expires_at: '2026-12-10T00:00:00Z',
      created_at: '2026-12-07T00:00:00Z',
    })
  )
})

test('InquiryMessage schemas validate reply payload and parse thread messages cleanly', () => {
  const payload = InquiryMessageCreateSchema.parse({ body: '  Yes, viewing at 3pm works!  ' })
  assert.equal(payload.body, 'Yes, viewing at 3pm works!')
  assert.throws(() => InquiryMessageCreateSchema.parse({ body: '   ' }))

  const reply = InquiryMessageOutSchema.parse({
    message_id: 'imsg_1',
    sender_role: 'agent',
    sender_name: 'Faizal Properties',
    body: 'Yes, viewing at 3pm works!',
    created_at: '2026-12-07T10:30:00Z',
  })
  assert.equal(reply.sender_role, 'agent')

  const agentInq = AgentInquiryOutSchema.parse({
    inquiry_id: 'inq_1',
    unit_id: 'un_1',
    unit_title: 'Master',
    rent_sen: 100000,
    student_id: 'usr_1',
    student_name: 'Amiko Maggy',
    intent: 'viewing',
    status: 'open',
    created_at: '2026-12-07T10:00:00Z',
    messages: [reply],
  })
  assert.equal(agentInq.messages.length, 1)
})

test('Money schemas reject values exceeding PG_INT4_MAX', () => {
  assert.throws(() =>
    UnitCreateSchema.parse({
      property_id: 'prop_1',
      title: 'Test Room',
      rent_sen: PG_INT4_MAX + 1,
      available_from: '2027-01-01',
    })
  )
  assert.throws(() =>
    QuoteCreateSchema.parse({
      rent_sen: PG_INT4_MAX + 1,
      deposit_sen: 0,
    })
  )
})

test('UnitRoommatesOutSchema validates unit roommate payload and rejects missing profile_ready fields', () => {
  const ready = UnitRoommatesOutSchema.parse({
    unit_id: 'un_1',
    unit_title: 'Master Room',
    gender_policy: 'female',
    profile_ready: true,
    missing_fields: [],
    total_matches: 1,
    roommates: [
      {
        student_id: 'usr_2',
        first_name: 'Nurul',
        university: 'Sunway University',
        same_university: true,
        budget_fits_unit: true,
        passes_strict_filters: true,
        score: 91,
        band: 'strong',
        breakdown: {
          university: 100,
          budget: 88,
          move_in: 95,
          lease: 100,
          lifestyle: 85,
          affinity: 90,
        },
        budget_min_sen: 50000,
        budget_max_sen: 95000,
        move_in_date: '2027-01-15',
        lease_months: 12,
        nationality: 'Malaysian',
        languages: ['English', 'Bahasa Melayu'],
        hobbies: ['Badminton'],
        shared_languages: ['English'],
        shared_hobbies: ['Badminton'],
        sleep: 'early',
        cleanliness: 4,
        smoking: false,
        match_reasons: ['Speaks English', 'Enjoys Badminton'],
      },
    ],
  })
  assert.equal(ready.roommates[0].first_name, 'Nurul')
  assert.equal(ready.roommates[0].band, 'strong')
  assert.equal('race' in ready.roommates[0], false)

  const incomplete = UnitRoommatesOutSchema.parse({
    unit_id: 'un_1',
    unit_title: null,
    gender_policy: 'any',
    profile_ready: false,
    missing_fields: ['university', 'budget'],
    total_matches: 0,
    roommates: [],
  })
  assert.equal(incomplete.profile_ready, false)
  assert.deepEqual(incomplete.missing_fields, ['university', 'budget'])
})
