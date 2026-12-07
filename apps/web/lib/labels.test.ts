import test from 'node:test'
import assert from 'node:assert/strict'
import {
  formatAmenityLabel,
  formatBreakdownLabel,
  formatRoomTypeLabel,
  formatSleepScheduleLabel,
  formatStatusLabel,
} from './labels.ts'

test('formatAmenityLabel maps known keys and title-cases unknown snake_case keys', () => {
  assert.equal(formatAmenityLabel('wifi'), 'Wi-Fi')
  assert.equal(formatAmenityLabel('aircon'), 'Aircon')
  assert.equal(formatAmenityLabel('washing_machine'), 'Washing machine')
  assert.equal(formatAmenityLabel('washer'), 'Washing machine')
  assert.equal(formatAmenityLabel('study_desk'), 'Study desk')
  assert.equal(formatAmenityLabel('shared_kitchen'), 'Shared Kitchen')
  assert.equal(formatAmenityLabel('parking'), 'Parking')
  assert.equal(formatAmenityLabel('  '), '')
})

test('formatRoomTypeLabel maps known room types and capitalizes fallbacks', () => {
  assert.equal(formatRoomTypeLabel('single'), 'Single room')
  assert.equal(formatRoomTypeLabel('master'), 'Master room')
  assert.equal(formatRoomTypeLabel('middle'), 'Middle room')
  assert.equal(formatRoomTypeLabel('shared'), 'Shared room')
  assert.equal(formatRoomTypeLabel('sharing'), 'Shared room')
  assert.equal(formatRoomTypeLabel('studio'), 'Studio')
  assert.equal(formatRoomTypeLabel(null), '')
  assert.equal(formatRoomTypeLabel(undefined), '')
})

test('formatStatusLabel maps known statuses and capitalizes fallbacks', () => {
  assert.equal(formatStatusLabel('published'), 'Published')
  assert.equal(formatStatusLabel('draft'), 'Draft')
  assert.equal(formatStatusLabel('paused'), 'Paused')
  assert.equal(formatStatusLabel('rented'), 'Rented')
  assert.equal(formatStatusLabel('archived'), 'Archived')
  assert.equal(formatStatusLabel('open'), 'Open')
  assert.equal(formatStatusLabel('quoted'), 'Quoted')
  assert.equal(formatStatusLabel('closed'), 'Closed')
})

test('formatBreakdownLabel maps known score breakdown keys and formats fallbacks', () => {
  assert.equal(formatBreakdownLabel('room_type'), 'Room type')
  assert.equal(formatBreakdownLabel('budget'), 'Budget')
  assert.equal(formatBreakdownLabel('commute'), 'Commute')
  assert.equal(formatBreakdownLabel('amenities'), 'Amenities')
  assert.equal(formatBreakdownLabel('lease'), 'Lease')
  assert.equal(formatBreakdownLabel('trust'), 'Trust')
  assert.equal(formatBreakdownLabel('university'), 'University')
  assert.equal(formatBreakdownLabel('lifestyle'), 'Lifestyle')
  assert.equal(formatBreakdownLabel('move_in'), 'Move-in')
  assert.equal(formatBreakdownLabel('affinity'), 'Affinity')
  assert.equal(formatBreakdownLabel('move_in_window'), 'Move in window')
})

test('formatSleepScheduleLabel maps sleep enum keys to readable labels', () => {
  assert.equal(formatSleepScheduleLabel('early'), 'Early bird')
  assert.equal(formatSleepScheduleLabel('early_bird'), 'Early bird')
  assert.equal(formatSleepScheduleLabel('flexible'), 'Flexible')
  assert.equal(formatSleepScheduleLabel('late'), 'Night owl')
  assert.equal(formatSleepScheduleLabel('night_owl'), 'Night owl')
  assert.equal(formatSleepScheduleLabel(null), '')
})
