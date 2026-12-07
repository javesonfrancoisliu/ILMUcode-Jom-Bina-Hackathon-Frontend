import test from 'node:test'
import assert from 'node:assert/strict'
import {
  formatProfileChoiceLabel,
  getLocalTodayIsoDate,
  hasAmenitySelected,
  isValidFutureOrTodayMoveInDate,
  mergeStudentPrefsGender,
  normalizeBackgroundValue,
  normalizeCapitalizedTag,
  normalizeCapitalizedTagList,
  normalizeRoomTypePref,
  normalizeSleepPref,
  parseCommuteMaxMinutes,
  PREFER_NOT_TO_SAY,
  toggleAmenitySelection,
  toggleCapitalizedTag,
  validateStudentBudgetRange,
} from './student-prefs.ts'

test('normalizeSleepPref maps legacy and current sleep values cleanly', () => {
  assert.equal(normalizeSleepPref('early'), 'early')
  assert.equal(normalizeSleepPref('early_bird'), 'early')
  assert.equal(normalizeSleepPref('late'), 'late')
  assert.equal(normalizeSleepPref('night_owl'), 'late')
  assert.equal(normalizeSleepPref('flexible'), 'flexible')
  assert.equal(normalizeSleepPref(undefined), 'flexible')
})

test('normalizeRoomTypePref maps legacy middle and shared values to backend options', () => {
  assert.equal(normalizeRoomTypePref('single'), 'single')
  assert.equal(normalizeRoomTypePref('middle'), 'single')
  assert.equal(normalizeRoomTypePref('master'), 'master')
  assert.equal(normalizeRoomTypePref('sharing'), 'sharing')
  assert.equal(normalizeRoomTypePref('shared'), 'sharing')
  assert.equal(normalizeRoomTypePref(null), 'single')
})

test('hasAmenitySelected and toggleAmenitySelection preserve washer and washing_machine cleanly', () => {
  assert.equal(hasAmenitySelected(['wifi', 'washer'], 'washing_machine'), true)
  assert.equal(hasAmenitySelected(['wifi', 'washing_machine'], 'washing_machine'), true)
  assert.equal(hasAmenitySelected(['wifi'], 'washing_machine'), false)
  assert.deepEqual(toggleAmenitySelection(['wifi', 'washer'], 'washing_machine'), ['wifi'])
  assert.deepEqual(toggleAmenitySelection(['wifi'], 'washing_machine'), ['wifi', 'washing_machine'])
})

test('mergeStudentPrefsGender preserves existing gender on profile prefs without overwriting', () => {
  assert.deepEqual(
    mergeStudentPrefsGender(
      { gender: 'female', sleep: 'early_bird' },
      { roommate_gender: 'female', sleep: 'early' }
    ),
    { gender: 'female', roommate_gender: 'female', sleep: 'early' }
  )
  assert.deepEqual(
    mergeStudentPrefsGender({}, { roommate_gender: 'any', sleep: 'flexible' }),
    { roommate_gender: 'any', sleep: 'flexible' }
  )
})

test('validateStudentBudgetRange requires positive numeric min and max budgets with min <= max', () => {
  assert.deepEqual(validateStudentBudgetRange('650', '950'), { minRm: 650, maxRm: 950 })
  assert.equal('error' in validateStudentBudgetRange('', '950'), true)
  assert.equal('error' in validateStudentBudgetRange('650', ''), true)
  assert.equal('error' in validateStudentBudgetRange('0', '950'), true)
  assert.equal('error' in validateStudentBudgetRange('-100', '950'), true)
  assert.equal('error' in validateStudentBudgetRange('abc', '950'), true)
  assert.equal('error' in validateStudentBudgetRange('1200', '900'), true)
})

test('getLocalTodayIsoDate and isValidFutureOrTodayMoveInDate reject past dates cleanly', () => {
  const today = getLocalTodayIsoDate(new Date(2026, 11, 7, 18, 0, 0))
  assert.equal(today, '2026-12-07')
  assert.equal(isValidFutureOrTodayMoveInDate('2026-12-07', today), true)
  assert.equal(isValidFutureOrTodayMoveInDate('2027-01-15', today), true)
  assert.equal(isValidFutureOrTodayMoveInDate('2026-12-06', today), false)
  assert.equal(isValidFutureOrTodayMoveInDate('2026-02-30', today), false)
  assert.equal(isValidFutureOrTodayMoveInDate('', today), false)
})

test('validateStudentBudgetRange rejects values exceeding INT4 max and parseCommuteMaxMinutes validates 1..240 ints', () => {
  assert.equal('error' in validateStudentBudgetRange('100', '22000000'), true)
  assert.deepEqual(parseCommuteMaxMinutes('25'), { minutes: 25 })
  assert.equal('error' in parseCommuteMaxMinutes(''), true)
  assert.equal('error' in parseCommuteMaxMinutes('0'), true)
  assert.equal('error' in parseCommuteMaxMinutes('241'), true)
  assert.equal('error' in parseCommuteMaxMinutes('25.5'), true)
})

test('normalizeCapitalizedTag and tag list helpers enforce title case, deduplication, and safe characters', () => {
  assert.equal(normalizeCapitalizedTag('  english '), 'English')
  assert.equal(normalizeCapitalizedTag('bahasa   melayu'), 'Bahasa Melayu')
  assert.equal(normalizeCapitalizedTag('gym & FITNESS'), 'Gym & Fitness')
  assert.equal(normalizeCapitalizedTag('k-pop'), 'K-Pop')
  assert.equal(normalizeCapitalizedTag('<script>'), null)
  assert.equal(normalizeBackgroundValue('prefer not to say', 60), PREFER_NOT_TO_SAY)
  assert.equal(normalizeBackgroundValue('indonesian', 60), 'Indonesian')
  assert.deepEqual(
    normalizeCapitalizedTagList(['english', 'ENGLISH', 'bahasa melayu', '<b>bad</b>'], 8),
    ['English', 'Bahasa Melayu']
  )
  assert.deepEqual(toggleCapitalizedTag(['English'], 'mandarin', 8), ['English', 'Mandarin'])
  assert.deepEqual(toggleCapitalizedTag(['English', 'Mandarin'], 'english', 8), ['Mandarin'])
  assert.equal(formatProfileChoiceLabel(PREFER_NOT_TO_SAY), 'Prefer not to say')
  assert.equal(formatProfileChoiceLabel('Malaysian'), 'Malaysian')
  assert.equal(formatProfileChoiceLabel(null), 'Not set')
})
