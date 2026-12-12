import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildTermMatcher, flattenText, locateQuote, parseSteps, stepsProblems, termVariants } from '@darslo/shared'

test('варианты термина: без скобок, аббревиатура, длинное пояснение', () => {
  assert.deepEqual(termVariants('Two-phase locking (2PL)'), ['Two-phase locking', '2PL'])
  assert.deepEqual(termVariants('SDLC (systems development life cycle)'), ['SDLC', 'systems development life cycle'])
  assert.deepEqual(termVariants('«include» relationship'), ['include relationship'])
  assert.deepEqual(termVariants('Interface'), [])
})

test('автоссылки: длинное раньше короткого, множественное число, регистр аббревиатур, границы слов', () => {
  const m = buildTermMatcher([
    { slug: 'use-case', term: 'Use case' },
    { slug: 'actor', term: 'Actor' },
    { slug: '2pl', term: 'Two-phase locking (2PL)' },
    { slug: 'strict-2pl', term: 'Strong strict 2PL (rigorous 2PL)' },
    { slug: 'knap', term: '0/1 knapsack' },
    { slug: 'wal', term: 'Write-ahead logging (WAL)' },
  ])
  const hits = (s: string) => m(s).map((h) => `${h.slug}:${h.text}`)
  assert.deepEqual(hits('Actors start use cases.'), ['actor:Actors', 'use-case:use cases'])
  assert.deepEqual(hits('Strong strict 2PL differs from 2PL.'), ['strict-2pl:Strong strict 2PL', '2pl:2PL'])
  assert.deepEqual(hits('Solve 0/1 knapsack, not 10/1 knapsack.'), ['knap:0/1 knapsack'])
  assert.deepEqual(hits('WAL first; a wall is not wal.'), ['wal:WAL'])
  assert.deepEqual(hits('reactor, factory'), [])
})

test('пошаговая диаграмма: основа + шаги, step+ наращивает, структурные ошибки', () => {
  const src = ['flowchart LR', '  A --> B', '%% step: start', 'class A now', '%% step: next', 'class B now', '%% step+: keep', 'class A done'].join('\n')
  const s = parseSteps(src)
  assert.equal(s.length, 3)
  assert.equal(s[0]!.code, 'flowchart LR\n  A --> B\nclass A now')
  assert.equal(s[1]!.code, 'flowchart LR\n  A --> B\nclass B now')
  assert.equal(s[2]!.code, 'flowchart LR\n  A --> B\nclass B now\nclass A done')
  assert.deepEqual(stepsProblems('flowchart LR\n%% step: only one\nA'), ['нужно минимум 2 шага (`%% step: …`)'])
  assert.deepEqual(stepsProblems('%% step:\nflowchart LR\n%% step: b\nflowchart LR'), ['шаг 1: нет пояснения'])
})

test('заметки: пробелы схлопываются на стыках узлов, map ведёт обратно, нужное вхождение, устаревшая цитата', () => {
  const { text, map } = flattenText(['  Two-phase ', '\n locking', ' (2PL)\n\n', 'locking again'])
  assert.equal(text, 'Two-phase locking (2PL) locking again')
  assert.deepEqual(map[text.indexOf('locking')], [1, 2])
  assert.deepEqual(map[text.lastIndexOf('locking')], [3, 0])
  assert.deepEqual(locateQuote(text, ' locking ', 1), [24, 31])
  assert.deepEqual(locateQuote(text, 'locking', 7), [10, 17], 'нет такого вхождения → первое')
  assert.deepEqual(locateQuote(text, 'phase\n  locking', 0), [4, 17], 'пробелы в цитате тоже схлопываются')
  assert.equal(locateQuote(text, 'deadlock', 0), null)
})
