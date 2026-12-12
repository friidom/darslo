import { test } from 'node:test'
import assert from 'node:assert/strict'
import { explainsByLetter, shuffleOptions } from '../lib/content.ts'
import type { Question } from '@darslo/shared'

const base = (id: string, answer: 'a' | ['a', 'c']): Question =>
  ({
    id,
    topic: 't',
    type: Array.isArray(answer) ? 'multi' : 'single',
    prompt: 'p',
    explanation: '',
    difficulty: 1,
    origin: 'human',
    review: { status: 'draft', reviewer: null, reviewedAt: null },
    sources: [],
    options: [
      { id: 'a', text: 'first' },
      { id: 'b', text: 'second' },
      { id: 'c', text: 'third' },
      { id: 'd', text: 'fourth' },
    ],
    answer,
  }) as Question

test('shuffleOptions keeps the correct text and the label sequence', () => {
  const q = base('q-sample-1', 'a')
  const s = shuffleOptions(q) as Extract<Question, { type: 'single' }>
  assert.deepEqual(s.options.map((o) => o.id), ['a', 'b', 'c', 'd'])
  assert.equal(s.options.length, 4)
  assert.equal(s.options.find((o) => o.id === s.answer)?.text, 'first')
})

test('shuffleOptions is deterministic for the same id', () => {
  assert.deepEqual(shuffleOptions(base('q-same', 'a')), shuffleOptions(base('q-same', 'a')))
})

test('shuffleOptions moves the correct answer away from the first place', () => {
  let first = 0
  const n = 300
  for (let i = 0; i < n; i++) {
    const s = shuffleOptions(base(`q-spread-${i}`, 'a'))
    if (s.type === 'single' && s.answer === 'a') first++
  }
  // при честном перемешивании ≈ 25%; старый порядок давал 100%
  assert.ok(first / n < 0.4, `правильный первым: ${first}/${n}`)
})

test('shuffleOptions maps every answer of a multi question', () => {
  const s = shuffleOptions(base('q-multi', ['a', 'c']))
  assert.equal(s.type, 'multi')
  if (s.type !== 'multi') return
  const texts = s.answer.map((id) => s.options.find((o) => o.id === id)?.text).sort()
  assert.deepEqual(texts, ['first', 'third'])
})

test('shuffleOptions leaves tf and fill questions untouched', () => {
  const tf = { ...base('q-tf', 'a'), type: 'tf', answer: true } as unknown as Question
  assert.equal(shuffleOptions(tf), tf)
})

test('questions whose explanation names option letters are left in place', () => {
  const q = { ...base('q-letters', 'a'), explanation: 'Option b is wrong; c and d are compound.' } as Question
  assert.equal(explainsByLetter(q.explanation), true)
  assert.equal(shuffleOptions(q), q)
  assert.equal(explainsByLetter('Water boils at 100 degrees.'), false)
})
