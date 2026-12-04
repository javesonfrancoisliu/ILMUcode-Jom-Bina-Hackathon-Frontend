import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildWhatsAppHref,
  isActiveMatchStatus,
  sanitizePhoneDigits,
} from './match-helpers.ts'

test('isActiveMatchStatus returns true only while run is queued or running', () => {
  assert.equal(isActiveMatchStatus('queued'), true)
  assert.equal(isActiveMatchStatus('running'), true)
  assert.equal(isActiveMatchStatus('complete'), false)
  assert.equal(isActiveMatchStatus('needs_input'), false)
  assert.equal(isActiveMatchStatus('no_match'), false)
  assert.equal(isActiveMatchStatus('failed'), false)
})

test('sanitizePhoneDigits and buildWhatsAppHref format Malaysian numbers safely', () => {
  assert.equal(sanitizePhoneDigits('+60 12-345 6789'), '60123456789')
  assert.equal(
    buildWhatsAppHref('+6012-3456789', 'Sunset Villa'),
    'https://wa.me/60123456789?text=Hi%2C%20I%20matched%20with%20Sunset%20Villa%20on%20RentAja.'
  )
  assert.equal(buildWhatsAppHref('abc', 'Sunset Villa'), null)
})
