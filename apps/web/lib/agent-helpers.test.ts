import test from 'node:test'
import assert from 'node:assert/strict'
import { ApiError } from './api.ts'
import {
  AGENT_LIST_LIMIT,
  formatApiErrorMessage,
  formatStudentDisplayLabel,
  formatUnitDisplayTitle,
  isListingLimitError,
  parseCloudinaryUploadConfig,
  safePhoneHref,
  safeWhatsappHref,
  shouldHydrateAgentProfile,
} from './agent-helpers.ts'

test('formatApiErrorMessage omits backend trace_id and surfaces 422 details.errors cleanly', () => {
  const err = new ApiError(402, {
    code: 'LISTING_LIMIT_REACHED',
    message: 'Free plan allows 5 active listings.',
    trace_id: 'tr_abc123',
  })
  assert.equal(formatApiErrorMessage(err), 'Free plan allows 5 active listings.')
  assert.equal(isListingLimitError(err), true)
  assert.equal(isListingLimitError(new Error('other')), false)

  const validationErr = new ApiError(422, {
    code: 'VALIDATION_ERROR',
    message: 'Request validation failed.',
    details: {
      errors: [{ loc: ['body', 'move_in_date'], msg: 'Value error, Choose today or later.' }],
    },
    trace_id: 'tr_val',
  })
  assert.equal(formatApiErrorMessage(validationErr), 'move_in_date: Choose today or later.')
})

test('safePhoneHref and safeWhatsappHref sanitize valid phone numbers and reject unsafe input', () => {
  assert.equal(safePhoneHref('+60 12-345 6789'), 'tel:+60123456789')
  assert.equal(safeWhatsappHref('+60 12-345 6789'), 'https://wa.me/60123456789')
  assert.equal(safePhoneHref('javascript:alert(1)'), null)
  assert.equal(safeWhatsappHref('123'), null)
})

test('parseCloudinaryUploadConfig builds unsigned upload URL only when env vars are set', () => {
  assert.equal(parseCloudinaryUploadConfig(undefined, 'preset'), null)
  assert.equal(parseCloudinaryUploadConfig('your_cloud_name', 'preset'), null)
  assert.deepEqual(parseCloudinaryUploadConfig('demo-cloud', 'rentaja_unsigned'), {
    cloudName: 'demo-cloud',
    uploadPreset: 'rentaja_unsigned',
    uploadUrl: 'https://api.cloudinary.com/v1_1/demo-cloud/image/upload',
  })
})

test('shouldHydrateAgentProfile hydrates only before initial hydration and when not saving', () => {
  assert.equal(shouldHydrateAgentProfile(false, false), true)
  assert.equal(shouldHydrateAgentProfile(true, false), false)
  assert.equal(shouldHydrateAgentProfile(false, true), false)
  assert.equal(shouldHydrateAgentProfile(true, true), false)
})

test('AGENT_LIST_LIMIT exports shared list page size', () => {
  assert.equal(AGENT_LIST_LIMIT, 50)
})

test('formatStudentDisplayLabel and formatUnitDisplayTitle return safe fallback labels instead of raw IDs', () => {
  assert.equal(formatStudentDisplayLabel('  Aina Zulkifli  '), 'Aina Zulkifli')
  assert.equal(formatStudentDisplayLabel(null), 'Student member')
  assert.equal(formatStudentDisplayLabel('   ', 'RentAja Student'), 'RentAja Student')

  assert.equal(formatUnitDisplayTitle('  Master Room  '), 'Master Room')
  assert.equal(formatUnitDisplayTitle(null), 'Student room')
  assert.equal(formatUnitDisplayTitle('', 'Untitled listing'), 'Untitled listing')
})
