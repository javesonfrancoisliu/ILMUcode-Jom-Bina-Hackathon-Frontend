import test from 'node:test'
import assert from 'node:assert/strict'
import {
  InquiryCreateSchema,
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
