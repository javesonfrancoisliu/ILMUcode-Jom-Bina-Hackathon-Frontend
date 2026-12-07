import test from 'node:test'
import assert from 'node:assert/strict'
import { parseMoney, parseStrictInt } from './utils.ts'

test('parseMoney preserves negatives, handles exact cents, and rejects malformed numbers', () => {
  assert.equal(parseMoney('680'), 68000)
  assert.equal(parseMoney('RM 1,250.50'), 125050)
  assert.equal(parseMoney('19.99'), 1999)
  assert.equal(parseMoney('1.005'), 101)
  assert.equal(parseMoney('-500'), -50000)
  assert.equal(Number.isNaN(parseMoney('')), true)
  assert.equal(Number.isNaN(parseMoney('abc')), true)
  assert.equal(Number.isNaN(parseMoney('12.34.56')), true)
  assert.equal(Number.isNaN(parseMoney('12,50')), true)
})

test('parseStrictInt parses strict whole integers only', () => {
  assert.equal(parseStrictInt('12'), 12)
  assert.equal(parseStrictInt('0'), 0)
  assert.equal(parseStrictInt('-3'), -3)
  assert.equal(parseStrictInt(''), null)
  assert.equal(parseStrictInt('12abc'), null)
  assert.equal(parseStrictInt('12.5'), null)
})
