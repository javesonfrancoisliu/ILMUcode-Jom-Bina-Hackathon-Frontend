import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { ApiError } from './api.ts'
import { AUTH_ME_STALE_TIME_MS } from './auth.ts'
import {
  findActiveUnitInquiry,
  isInquiryConflictError,
  isSafeImageUrl,
  resolveInquiryPanelState,
} from './unit-inquiry.ts'

test('resolveInquiryPanelState blocks non-student roles from submitting 403 requests', () => {
  const agentState = resolveInquiryPanelState({
    role: 'agent',
    submitted: null,
    existingInquiry: null,
  })
  assert.equal(agentState.kind, 'role_blocked')

  const adminState = resolveInquiryPanelState({
    role: 'admin',
    submitted: null,
    existingInquiry: null,
  })
  assert.equal(adminState.kind, 'role_blocked')
})

test('resolveInquiryPanelState returns active inquiry instead of re-opening form on duplicate unit inquiry', () => {
  const existing = {
    inquiry_id: 'inq_001',
    unit_id: 'un_123',
    unit_title: 'Sunway Studio',
    unit_area: 'Bandar Sunway',
    unit_rent_sen: 85000,
    agent_id: 'usr_agent',
    agent_name: 'Faizal',
    intent: 'viewing' as const,
    message: 'Is this still open?',
    status: 'open' as const,
    created_at: '2026-12-07T09:00:00Z',
    quote: null,
    messages: [],
  }

  const fromExisting = resolveInquiryPanelState({
    role: 'student',
    submitted: null,
    existingInquiry: existing,
  })
  assert.equal(fromExisting.kind, 'active_inquiry')
  if (fromExisting.kind === 'active_inquiry') {
    assert.equal(fromExisting.inquiryId, 'inq_001')
    assert.equal(fromExisting.status, 'open')
  }

  const formState = resolveInquiryPanelState({
    role: 'student',
    submitted: null,
    existingInquiry: null,
  })
  assert.equal(formState.kind, 'form')
})

test('findActiveUnitInquiry ignores closed inquiries and matches open or quoted inquiries', () => {
  const found = findActiveUnitInquiry('un_abc', [
    {
      inquiry_id: 'inq_closed',
      unit_id: 'un_abc',
      unit_title: 'Room A',
      unit_area: 'Subang Jaya',
      unit_rent_sen: 70000,
      agent_id: 'usr_1',
      agent_name: 'Mei Lin',
      intent: 'ask',
      message: null,
      status: 'closed',
      created_at: '2026-12-06T09:00:00Z',
      quote: null,
      messages: [],
    },
    {
      inquiry_id: 'inq_open',
      unit_id: 'un_abc',
      unit_title: 'Room A',
      unit_area: 'Subang Jaya',
      unit_rent_sen: 70000,
      agent_id: 'usr_1',
      agent_name: 'Mei Lin',
      intent: 'viewing',
      message: null,
      status: 'quoted',
      created_at: '2026-12-07T09:00:00Z',
      quote: null,
      messages: [],
    },
  ])
  assert.equal(found?.inquiry_id, 'inq_open')
})

test('isInquiryConflictError detects 409 INQUIRY_EXISTS responses cleanly', () => {
  const conflict = new ApiError(409, {
    code: 'INQUIRY_EXISTS',
    message: 'You already have an active inquiry for this unit.',
    details: { inquiry_id: 'inq_99' },
    trace_id: 'req_xyz',
  })
  const unauthorized = new ApiError(401, {
    code: 'UNAUTHORIZED',
    message: 'Unauthorized',
    details: {},
    trace_id: 'req_123',
  })

  assert.equal(isInquiryConflictError(conflict), true)
  assert.equal(isInquiryConflictError(unauthorized), false)
  assert.equal(isInquiryConflictError(new Error('network')), false)
})

test('AUTH_ME_STALE_TIME_MS caches /me for at least 5 minutes and public/seed room photos exist', () => {
  assert.equal(AUTH_ME_STALE_TIME_MS >= 300_000, true)
  const seedDir = path.resolve(import.meta.dirname, '../public/seed')
  for (let i = 1; i <= 6; i += 1) {
    const filePath = path.join(seedDir, `room-${i}.jpg`)
    assert.equal(fs.existsSync(filePath), true, `Missing ${filePath}`)
    assert.equal(fs.statSync(filePath).size > 10_000, true, `Empty ${filePath}`)
  }
})

test('isSafeImageUrl permits https, relative paths, and localhost dev images only', () => {
  assert.equal(isSafeImageUrl('https://rentaja-web.vercel.app/seed/room-1.jpg'), true)
  assert.equal(isSafeImageUrl('/seed/room-1.jpg'), true)
  assert.equal(isSafeImageUrl('http://localhost:3000/seed/room-1.jpg'), true)
  assert.equal(isSafeImageUrl('http://127.0.0.1:3010/seed/room-1.jpg'), true)
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false)
  assert.equal(isSafeImageUrl('data:image/svg+xml,<svg/>'), false)
  assert.equal(isSafeImageUrl('http://evil.example/track.png'), false)
  assert.equal(isSafeImageUrl('//evil.example/track.png'), false)
  assert.equal(isSafeImageUrl(''), false)
})
