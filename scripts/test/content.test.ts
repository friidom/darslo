import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildContent, type IdLock } from '../lib/content.ts'

const repoContent = join(import.meta.dirname, '..', '..', 'content')
const emptyLock: IdLock = { version: 1, ids: {} }
const errors = (r: ReturnType<typeof buildContent>) => r.issues.filter((i) => i.level === 'error')

/** Временная папка content/ с одним курсом из шаблона. */
function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'darslo-content-'))
  const course = join(dir, 'courses', 'test-course')
  cpSync(join(repoContent, '_template'), course, { recursive: true })
  const f = join(course, 'course.yaml')
  writeFileSync(f, readFileSync(f, 'utf8').replace('__COURSE_ID__', 'test-course'))
  return { dir, course }
}

const topic = (extra = '') => `---
id: t1
title: 'Тема'
review: { status: approved, reviewer: 'qa', reviewedAt: '2026-12-02' }
${extra}
---
Текст
`

test('репозиторий: dev-сборка (демо-курс) проходит без ошибок', () => {
  const r = buildContent({
    contentDir: repoContent,
    prod: false,
    includeDemo: true,
    lock: emptyLock,
  })
  assert.deepEqual(errors(r), [])
  assert.ok(r.bundle.courses.some((c) => c.demo))
})

test('prod-сборка не включает демо-курс и черновики', () => {
  const r = buildContent({
    contentDir: repoContent,
    prod: true,
    includeDemo: true,
    lock: emptyLock,
  })
  assert.equal(r.bundle.courses.filter((c) => c.demo).length, 0)
})

test('пустой курс из шаблона валиден', () => {
  const { dir } = fixture()
  const r = buildContent({ contentDir: dir, prod: false, includeDemo: false, lock: emptyLock })
  assert.deepEqual(errors(r), [])
  assert.equal(r.bundle.courses[0]?.id, 'test-course')
})

test('approved-тема без источника — ошибка (прослеживаемость)', () => {
  const { dir, course } = fixture()
  writeFileSync(join(course, 'topics', 't1.md'), topic())
  const r = buildContent({ contentDir: dir, prod: false, includeDemo: false, lock: emptyLock })
  assert.ok(errors(r).some((e) => e.msg.includes('нет ссылки на источник')))
})

test('ссылка на несуществующий источник — ошибка', () => {
  const { dir, course } = fixture()
  writeFileSync(
    join(course, 'topics', 't1.md'),
    topic(`sources: [{ sourceId: 'sha256:${'a'.repeat(64)}', pages: '2' }]`),
  )
  const r = buildContent({ contentDir: dir, prod: false, includeDemo: false, lock: emptyLock })
  assert.ok(errors(r).some((e) => e.msg.includes('не найден в sources/manifest.yaml')))
})

test('удалённый опубликованный ID — ошибка', () => {
  const { dir } = fixture()
  const lock: IdLock = { version: 1, ids: { 'topic:test-course/gone': '2026-12-01' } }
  const r = buildContent({ contentDir: dir, prod: false, includeDemo: false, lock })
  assert.ok(errors(r).some((e) => e.msg.includes('topic:test-course/gone')))
})
