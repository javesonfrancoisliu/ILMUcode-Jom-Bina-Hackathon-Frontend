import test from 'node:test'
import assert from 'node:assert/strict'
import {
  filterUniversities,
  formatUniversityType,
  matchesUniversityOption,
} from './universities.ts'
import type { UniversityOut } from './schemas.ts'

const SAMPLE: UniversityOut[] = [
  { id: 'um', name: 'Universiti Malaya', short_name: 'UM', type: 'public' },
  { id: 'ukm', name: 'Universiti Kebangsaan Malaysia', short_name: 'UKM', type: 'public' },
  { id: 'sunway', name: 'Sunway University', short_name: null, type: 'private' },
  {
    id: 'monash',
    name: 'Monash University Malaysia',
    short_name: null,
    type: 'foreign_branch',
  },
]

test('filterUniversities matches full name and short_name case-insensitively', () => {
  assert.equal(filterUniversities(SAMPLE, '').length, 4)
  assert.deepEqual(
    filterUniversities(SAMPLE, 'ukm').map((u) => u.id),
    ['ukm']
  )
  assert.deepEqual(
    filterUniversities(SAMPLE, 'malaya').map((u) => u.id),
    ['um']
  )
  assert.deepEqual(
    filterUniversities(SAMPLE, 'branch').map((u) => u.id),
    ['monash']
  )
})

test('matchesUniversityOption and formatUniversityType behave deterministically', () => {
  assert.equal(matchesUniversityOption(SAMPLE, 'Universiti Malaya'), true)
  assert.equal(matchesUniversityOption(SAMPLE, 'UM'), false)
  assert.equal(matchesUniversityOption(SAMPLE, ''), false)
  assert.equal(formatUniversityType('public'), 'Public UA')
  assert.equal(formatUniversityType('private'), 'Private')
  assert.equal(formatUniversityType('foreign_branch'), 'Foreign Branch')
})
