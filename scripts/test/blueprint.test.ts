import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sectionPool, toPublicQuestion, type Question } from '@darslo/shared'

const A = `sha256:${'a'.repeat(64)}`
const B = `sha256:${'b'.repeat(64)}`

const q = (over: Record<string, unknown>) =>
  ({
    id: 'q',
    topic: 't1',
    prompt: 'p',
    explanation: '',
    difficulty: 1,
    origin: 'ai-assisted',
    review: { status: 'draft', reviewer: null, reviewedAt: null },
    sources: [{ sourceId: A, pages: '1' }],
    ...over,
  }) as unknown as Question

test('секция с источниками: годятся только вопросы, у которых ВСЕ источники в списке', () => {
  const qs = [
    q({ id: 'only-a', type: 'tf', answer: true }),
    q({
      id: 'a-and-b',
      type: 'tf',
      answer: false,
      sources: [
        { sourceId: A, pages: '1' },
        { sourceId: B, pages: '2' },
      ],
    }),
    q({ id: 'only-b', type: 'tf', answer: true, sources: [{ sourceId: B, pages: '1' }] }),
    q({ id: 'fill-a', type: 'fill', answer: ['x'] }),
  ]
  const pool = sectionPool({ types: ['tf'], units: [], sourceIds: [A] }, qs, [])
  assert.deepEqual(
    pool.map((x) => x.id),
    ['only-a'],
  )
})

test('вопрос без источников не попадает в секцию с фильтром по источникам', () => {
  const qs = [q({ id: 'none', type: 'tf', answer: true, sources: [] })]
  assert.equal(sectionPool({ types: ['tf'], units: [], sourceIds: [A] }, qs, []).length, 0)
})

test('пустой список источников в секции — без ограничения по источникам', () => {
  const qs = [q({ id: 'x', type: 'tf', answer: true, sources: [{ sourceId: B, pages: '1' }] })]
  assert.equal(sectionPool({ types: ['tf'], units: [], sourceIds: [] }, qs, []).length, 1)
})

test('юниты и типы по-прежнему работают вместе с источниками', () => {
  const qs = [
    q({
      id: 'in-unit',
      topic: 't1',
      type: 'single',
      options: [
        { id: 'a', text: 'a' },
        { id: 'b', text: 'b' },
      ],
      answer: 'a',
    }),
    q({
      id: 'other-unit',
      topic: 't2',
      type: 'single',
      options: [
        { id: 'a', text: 'a' },
        { id: 'b', text: 'b' },
      ],
      answer: 'a',
    }),
  ]
  const units = [
    { id: 'u1', topics: ['t1'] },
    { id: 'u2', topics: ['t2'] },
  ]
  const pool = sectionPool({ types: ['single'], units: ['u1'], sourceIds: [] }, qs, units)
  assert.deepEqual(
    pool.map((x) => x.id),
    ['in-unit'],
  )
})

test('верно / неверно отдаётся клиенту как tf с вариантами true и false, без ответа', () => {
  const p = toPublicQuestion(q({ id: 'tf1', type: 'tf', answer: false }))
  assert.equal(p.type, 'tf')
  assert.deepEqual(
    p.options.map((o) => o.id),
    ['true', 'false'],
  )
  assert.ok(!('answer' in p))
})
