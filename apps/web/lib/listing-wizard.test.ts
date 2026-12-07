import test from 'node:test'
import assert from 'node:assert/strict'
import { z } from 'zod'
import { formatApiErrorMessage } from './agent-helpers.ts'
import {
  DEFAULT_LISTING_FORM,
  applyGeocodeResult,
  applyUniversityPreset,
  getNextPhotoPosition,
  validateListingStep,
} from './listing-wizard.ts'

test('DEFAULT_LISTING_FORM does not hardcode Sunway coordinates or default rent', () => {
  assert.equal(DEFAULT_LISTING_FORM.area, '')
  assert.equal(DEFAULT_LISTING_FORM.lat, '')
  assert.equal(DEFAULT_LISTING_FORM.lng, '')
  assert.equal(DEFAULT_LISTING_FORM.rent_rm, '')
})

test('validateListingStep validates steps cleanly without raw Zod JSON', () => {
  const step1 = validateListingStep(1, DEFAULT_LISTING_FORM, false)
  assert.equal(step1.valid, false)
  assert.ok(step1.fieldErrors.area)
  assert.ok(step1.fieldErrors.public_address)
  assert.ok(step1.fieldErrors.lat)
  assert.ok(step1.fieldErrors.lng)

  const validStep1 = validateListingStep(
    1,
    {
      ...DEFAULT_LISTING_FORM,
      area: 'Cyberjaya',
      public_address: 'Tamarind Suites',
      address_private: 'Block A-08-02',
      lat: '2.9225',
      lng: '101.6368',
    },
    false
  )
  assert.equal(validStep1.valid, true)

  const step2Bad = validateListingStep(
    2,
    {
      ...DEFAULT_LISTING_FORM,
      title: '',
      rent_rm: '0',
      deposit_months: '-1',
      min_lease_months: '0',
    },
    false
  )
  assert.equal(step2Bad.valid, false)
  assert.ok(step2Bad.fieldErrors.title)
  assert.ok(step2Bad.fieldErrors.rent_rm)
  assert.ok(step2Bad.fieldErrors.deposit_months)
  assert.ok(step2Bad.fieldErrors.min_lease_months)

  const step3DraftZero = validateListingStep(
    3,
    {
      ...DEFAULT_LISTING_FORM,
      photos: [],
    },
    false
  )
  assert.equal(step3DraftZero.valid, true)

  const step3PublishBad = validateListingStep(
    3,
    {
      ...DEFAULT_LISTING_FORM,
      photos: [],
    },
    true
  )
  assert.equal(step3PublishBad.valid, false)
  assert.ok(step3PublishBad.fieldErrors.photos)

  const step3PublishOneOk = validateListingStep(
    3,
    {
      ...DEFAULT_LISTING_FORM,
      photos: ['https://cdn.example.com/1.jpg'],
    },
    true
  )
  assert.equal(step3PublishOneOk.valid, true)
})

test('applyGeocodeResult and applyUniversityPreset populate coordinates and preserve existing unit fields', () => {
  const afterGeo = applyGeocodeResult(
    {
      ...DEFAULT_LISTING_FORM,
      address_private: 'Unit 12-03',
      title: 'Middle Room',
    },
    {
      label: 'Tamarind Suites, Cyberjaya, Selangor',
      area: 'Cyberjaya',
      public_address: 'Tamarind Suites, Persiaran Multimedia',
      lat: 2.922512,
      lng: 101.636812,
    }
  )
  assert.equal(afterGeo.area, 'Cyberjaya')
  assert.equal(afterGeo.public_address, 'Tamarind Suites, Persiaran Multimedia')
  assert.equal(afterGeo.lat, '2.922512')
  assert.equal(afterGeo.lng, '101.636812')
  assert.equal(afterGeo.address_private, 'Unit 12-03')
  assert.equal(afterGeo.title, 'Middle Room')

  const afterUni = applyUniversityPreset(
    {
      ...DEFAULT_LISTING_FORM,
      area: 'Old Area',
    },
    {
      id: 'uni_1',
      name: 'Universiti Kebangsaan Malaysia',
      short_name: 'UKM',
      type: 'public',
      lat: 2.9293,
      lng: 101.7785,
    }
  )
  assert.equal(afterUni.area, 'UKM')
  assert.equal(afterUni.public_address, 'Near Universiti Kebangsaan Malaysia')
  assert.equal(afterUni.lat, '2.929300')
  assert.equal(afterUni.lng, '101.778500')
})

test('formatApiErrorMessage turns ZodError into human-readable lines instead of JSON', () => {
  let caught: unknown
  try {
    z.object({ area: z.string().min(1, 'Area is required') }).parse({ area: '' })
  } catch (err) {
    caught = err
  }
  const msg = formatApiErrorMessage(caught)
  assert.equal(msg.includes('[{"'), false)
  assert.match(msg, /Area is required/)
})

test('getNextPhotoPosition avoids position collisions when photo indices have gaps', () => {
  assert.equal(getNextPhotoPosition([]), 0)
  assert.equal(getNextPhotoPosition([{ position: 0 }, { position: 2 }]), 3)
})
