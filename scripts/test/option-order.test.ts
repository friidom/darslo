import { test } from 'node:test'
import assert from 'node:assert/strict'
import { naturalOrder } from '../lib/content.ts'

test('naturalOrder keeps True/False, Yes/No and ascending numbers in place', () => {
  assert.equal(naturalOrder(['True', 'False']), true)
  assert.equal(naturalOrder(['Yes', 'No']), true)
  assert.equal(naturalOrder(['340', '1,640', '4,000', '90,000,000,000']), true)
  assert.equal(naturalOrder(['0.5', '2', '10']), true)
})

test('naturalOrder still lets everything else be shuffled', () => {
  assert.equal(naturalOrder(['False', 'True']), false)
  assert.equal(naturalOrder(['4,000', '1,640']), false)
  assert.equal(naturalOrder(['3', '3']), false)
  assert.equal(naturalOrder(['IS(D), S(P)', 'S(D)']), false)
  assert.equal(naturalOrder(['42']), false)
})
