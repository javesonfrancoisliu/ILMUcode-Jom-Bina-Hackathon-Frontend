import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BundleResultSchema,
  ChatReplyOutSchema,
  ChatRequestSchema,
  ContactCardSchema,
  InquiryCreateSchema,
  MatchRunAcceptedSchema,
  MeOutSchema,
  PublicStatsSchema,
  PublicUnitSummarySchema,
  StudentProfileUpdateSchema,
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
    gender_policy: 'female_only',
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
