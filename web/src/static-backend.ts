/**
 * Статическая версия (GitHub Pages): вместо сервера те же ответы собираются в браузере.
 * Контент — data/bundle.json (собирается npm run content:build). Прогресс, попытки, заметки и отчёты — localStorage.
 * Логика повторяет server/src/modules/*. Прогресс хранится только в этом браузере.
 */
import {
  grade,
  InvalidResponse,
  readiness,
  sectionPool,
  solution,
  toPublicQuestion,
  topicMastery,
  type CompiledCourse,
  type ContentBundle,
  type GlossaryEntry,
  type Mastery,
  type Question,
} from '@darslo/shared'
import { tr } from './i18n.ts'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

type Body = Record<string, any>
type Section = { id: string; title: string; points: number | null; requested: number; questionIds: string[] }
type StoredAnswer = { topicId: string; response: unknown; score: number | null; timeMs: number | null; createdAt: string }
type StoredAttempt = {
  id: string
  courseId: string
  mode: 'practice' | 'exam' | 'checkpoint'
  plan: { questionIds: string[]; sections: Section[] | null }
  startedAt: string
  finishedAt: string | null
  contentVersion: string
  answers: Record<string, StoredAnswer>
}
type StoredNote = {
  id: string
  courseId: string
  topicId: string
  quote: string
  occurrence: number
  text: string
  createdAt: string
  updatedAt: string
}
type StoredReport = { id: string; courseId: string; targetType: string; targetId: string; message: string; createdAt: string }
type State = {
  /** courseId → topicId → время отметки «изучено» (null — снято) */
  read: Record<string, Record<string, string | null>>
  visited: { courseId: string; topicId: string } | null
  attempts: Record<string, StoredAttempt>
  notes: StoredNote[]
  reports: StoredReport[]
}

const STORE_KEY = 'darslo:v1'
const MAX_NOTES = 2000
const MAX_SCORED_ANSWERS = 3000

/* ---------- Хранилище и бандл ---------- */

const emptyState = (): State => ({ read: {}, visited: null, attempts: {}, notes: [], reports: [] })

function readState(): State {
  try {
    return { ...emptyState(), ...JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}') }
  } catch {
    return emptyState()
  }
}

function writeState(s: State) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s))
  } catch {
    throw new ApiError(507, tr('не хватает места в браузере для сохранения'))
  }
}

let bundle: Promise<ContentBundle> | null = null
function loadBundle(): Promise<ContentBundle> {
  bundle ??= fetch(`${import.meta.env.BASE_URL}data/bundle.json`)
    .then(async (r) => {
      if (!r.ok) throw new ApiError(r.status, tr('не удалось загрузить материалы'))
      return (await r.json()) as ContentBundle
    })
    .catch((e) => {
      bundle = null
      throw e
    })
  return bundle
}

const now = () => new Date().toISOString()
const newId = () => crypto.randomUUID()
function shuffle<T>(xs: T[]): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

function courseOf(b: ContentBundle, id: string): CompiledCourse {
  const c = b.courses.find((x) => x.id === id)
  if (!c) throw new ApiError(404, tr('курс не найден'))
  return c
}

function questionOf(c: CompiledCourse, id: string): Question {
  const q = c.questions.find((x) => x.id === id)
  if (!q) throw new ApiError(404, tr('вопрос не найден'))
  return q
}

function gradeOrThrow(q: Question, raw: unknown) {
  try {
    return grade(q, raw)
  } catch (e) {
    if (e instanceof InvalidResponse) throw new ApiError(400, tr('некорректный ответ'))
    throw e
  }
}

/* ---------- DTO (как в server/src/modules/content.ts) ---------- */

const summary = (c: CompiledCourse) => {
  const { sources: _sources, ...exam } = c.exam
  return {
    id: c.id,
    title: c.title,
    shortTitle: c.shortTitle ?? null,
    description: c.description,
    language: c.language,
    demo: c.demo,
    status: c.status,
    exam,
    topicsCount: c.topics.length,
    questionsCount: c.questions.length,
    termsCount: c.glossary.length,
    firstTopicId: c.topics[0]?.id ?? null,
  }
}

const publicTerm = (g: GlossaryEntry) => ({
  slug: g.slug,
  term: g.term,
  definition: g.definition,
  translations: g.translations,
  reviewStatus: g.review.status,
})

function courseDetail(c: CompiledCourse) {
  return {
    ...summary(c),
    instructors: c.instructors,
    units: c.units,
    topics: c.topics.map((t) => ({
      id: t.id,
      title: t.title,
      unitId: t.unitId,
      examStatus: t.examStatus,
      estMinutes: t.estMinutes ?? null,
      reviewStatus: t.review.status,
      origin: t.origin,
      questionsCount: c.questions.filter((q) => q.topic === t.id).length,
    })),
    blueprint: c.blueprint,
    sourcesCount: c.sources.length,
  }
}

function topicDetail(c: CompiledCourse, topicId: string) {
  const i = c.topics.findIndex((t) => t.id === topicId)
  const t = c.topics[i]
  if (!t) throw new ApiError(404, tr('тема не найдена'))
  const slugs = new Set([...t.terms, ...[...t.body.matchAll(/\]\(term:([a-z0-9-]+)\)/g)].map((m) => m[1]!)])
  const checkpointIds = new Set([...t.body.matchAll(/```question\s+([a-z0-9-]+)/g)].map((m) => m[1]!))
  const srcById = new Map(c.sources.map((s) => [s.id, s]))
  const brief = (x?: { id: string; title: string }) => (x ? { id: x.id, title: x.title } : null)
  return {
    course: { id: c.id, title: c.title, demo: c.demo },
    topic: {
      id: t.id,
      title: t.title,
      unitId: t.unitId,
      examStatus: t.examStatus,
      estMinutes: t.estMinutes ?? null,
      reviewStatus: t.review.status,
      origin: t.origin,
      body: t.body,
      summary: t.summary ?? null,
      resources: t.resources,
    },
    unit: brief(c.units.find((u) => u.id === t.unitId)),
    terms: c.glossary.filter((g) => slugs.has(g.slug)).map(publicTerm),
    checkpoints: c.questions.filter((q) => checkpointIds.has(q.id)).map(toPublicQuestion),
    sources: t.sources.map((r) => ({
      ...r,
      title: srcById.get(r.sourceId)?.title ?? '—',
      locator: srcById.get(r.sourceId)?.locator ?? 'page',
    })),
    prev: brief(c.topics[i - 1]),
    next: brief(c.topics[i + 1]),
  }
}

/* ---------- Прогресс (как в server/src/modules/progress.ts) ---------- */

function courseProgress(s: State, c: CompiledCourse) {
  const readMap = s.read[c.id] ?? {}
  const rows: { topicId: string; score: number; createdAt: string }[] = []
  for (const a of Object.values(s.attempts)) {
    if (a.courseId !== c.id) continue
    for (const ans of Object.values(a.answers)) {
      if (ans.score !== null) rows.push({ topicId: ans.topicId, score: ans.score, createdAt: ans.createdAt })
    }
  }
  rows.sort((x, y) => x.createdAt.localeCompare(y.createdAt))
  const scores = new Map<string, number[]>()
  for (const r of rows.slice(-MAX_SCORED_ANSWERS)) scores.set(r.topicId, [...(scores.get(r.topicId) ?? []), r.score])

  const topics: Record<string, { read: boolean; mastery: Mastery; answered: number; recentAvg: number | null }> = {}
  for (const t of c.topics) {
    const sc = scores.get(t.id) ?? []
    const read = Boolean(readMap[t.id])
    const last = sc.slice(-10)
    topics[t.id] = {
      read,
      mastery: topicMastery(sc, read),
      answered: sc.length,
      recentAvg: last.length ? last.reduce((a, b) => a + b, 0) / last.length : null,
    }
  }
  return {
    readiness: readiness(c.topics.map((t) => ({ examStatus: t.examStatus, mastery: topics[t.id]!.mastery }))),
    confirmedTopics: c.topics.filter((t) => t.examStatus === 'confirmed').length,
    topics,
    weakTopics: c.topics.filter((t) => topics[t.id]!.answered >= 2 && topics[t.id]!.recentAvg! < 0.6).map((t) => t.id),
  }
}

function markTopic(b: ContentBundle, s: State, courseId: string, topicId: string, body: Body) {
  const c = courseOf(b, courseId)
  if (!c.topics.some((t) => t.id === topicId)) throw new ApiError(404, tr('тема не найдена'))
  const readAt = body.read === undefined ? undefined : body.read ? now() : null
  const perCourse = (s.read[courseId] ??= {})
  if (readAt !== undefined) perCourse[topicId] = readAt
  s.visited = { courseId, topicId }
  return { ok: true }
}

/* ---------- Заметки ---------- */

const noteDto = ({ courseId: _c, ...n }: StoredNote) => n

function createNote(b: ContentBundle, s: State, courseId: string, body: Body) {
  const c = courseOf(b, courseId)
  const quote = String(body.quote ?? '').trim().slice(0, 1000)
  const text = String(body.text ?? '').trim().slice(0, 5000)
  if (!quote && !text) throw new ApiError(400, tr('пустая заметка'))
  if (!c.topics.some((t) => t.id === body.topicId)) throw new ApiError(404, tr('тема не найдена'))
  if (s.notes.length >= MAX_NOTES) throw new ApiError(409, tr('слишком много заметок'))
  const at = now()
  const note: StoredNote = {
    id: newId(),
    courseId,
    topicId: String(body.topicId),
    quote,
    occurrence: Math.min(Math.max(Number(body.occurrence ?? 0) | 0, 0), 10_000),
    text,
    createdAt: at,
    updatedAt: at,
  }
  s.notes.push(note)
  return noteDto(note)
}

function updateNote(s: State, id: string, body: Body) {
  const n = s.notes.find((x) => x.id === id)
  if (!n) throw new ApiError(404, tr('заметка не найдена'))
  n.text = String(body.text ?? '').trim().slice(0, 5000)
  n.updatedAt = now()
  return { ok: true }
}

function deleteNote(s: State, id: string) {
  const before = s.notes.length
  s.notes = s.notes.filter((n) => n.id !== id)
  if (s.notes.length === before) throw new ApiError(404, tr('заметка не найдена'))
  return { ok: true }
}

/* ---------- Попытки (как в server/src/modules/attempts.ts) ---------- */

function startAttempt(b: ContentBundle, s: State, body: Body) {
  const mode = body.mode
  if (mode !== 'practice' && mode !== 'exam') throw new ApiError(400, tr('неверный режим'))
  const c = courseOf(b, String(body.courseId))
  const count = Math.min(Math.max(Number(body.count ?? 10) | 0, 1), 50)
  let plan: StoredAttempt['plan']
  if (mode === 'practice') {
    const topicIds: string[] | undefined = Array.isArray(body.topicIds) ? body.topicIds : undefined
    const pool = c.questions.filter((q) => !topicIds?.length || topicIds.includes(q.topic))
    if (!pool.length) throw new ApiError(409, tr('по выбранным темам пока нет вопросов'))
    plan = { questionIds: shuffle(pool).slice(0, count).map((q) => q.id), sections: null }
  } else {
    const bp = c.blueprint
    if (!bp?.sections.length) throw new ApiError(409, tr('формат экзамена ещё не задан (exam-blueprint.yaml)'))
    const used = new Set<string>()
    const sections: Section[] = bp.sections.map((sec) => {
      const picked = shuffle(sectionPool(sec, c.questions, c.units).filter((q) => !used.has(q.id))).slice(0, sec.count)
      picked.forEach((q) => used.add(q.id))
      return { id: sec.id, title: sec.title, points: sec.points ?? null, requested: sec.count, questionIds: picked.map((q) => q.id) }
    })
    plan = { questionIds: sections.flatMap((x) => x.questionIds), sections }
    if (!plan.questionIds.length) throw new ApiError(409, tr('для экзамена пока нет вопросов'))
  }
  const attempt: StoredAttempt = {
    id: newId(),
    courseId: c.id,
    mode,
    plan,
    startedAt: now(),
    finishedAt: null,
    contentVersion: b.contentVersion,
    answers: {},
  }
  s.attempts[attempt.id] = attempt
  return {
    id: attempt.id,
    mode,
    courseId: c.id,
    durationMinutes: mode === 'exam' ? (c.blueprint?.durationMinutes ?? null) : null,
    sections: plan.sections,
    questions: plan.questionIds.map((id) => toPublicQuestion(questionOf(c, id))),
  }
}

function ownAttempt(s: State, id: string): StoredAttempt {
  const a = s.attempts[id]
  if (!a) throw new ApiError(404, tr('попытка не найдена'))
  return a
}

function saveAnswer(a: StoredAttempt, q: Question, raw: unknown, timeMs?: number | null) {
  const g = gradeOrThrow(q, raw)
  const prev = a.answers[q.id]
  a.answers[q.id] = {
    topicId: q.topic,
    response: g.response,
    score: g.score,
    timeMs: timeMs ?? null,
    createdAt: prev?.createdAt ?? now(),
  }
  return g
}

function answerAttempt(b: ContentBundle, s: State, id: string, body: Body) {
  const a = ownAttempt(s, id)
  const qid = String(body.questionId ?? '')
  if (!a.plan.questionIds.includes(qid)) throw new ApiError(400, tr('вопрос не из этой попытки'))
  const c = courseOf(b, a.courseId)
  const q = questionOf(c, qid)
  // после завершения можно только оценить себя по развёрнутым ответам
  if (a.finishedAt && q.type !== 'open') throw new ApiError(409, tr('попытка завершена'))
  const g = saveAnswer(a, q, body.response, body.timeMs)
  if (a.finishedAt) return results(b, a)
  if (a.mode === 'exam') return { saved: true }
  return { score: g.score, ...solution(q) }
}

function finishAttempt(b: ContentBundle, s: State, id: string) {
  const a = ownAttempt(s, id)
  if (!a.finishedAt) a.finishedAt = now()
  return { ...results(b, a), finishedAt: a.finishedAt }
}

function attemptResults(b: ContentBundle, s: State, id: string) {
  const a = ownAttempt(s, id)
  if (!a.finishedAt) throw new ApiError(409, tr('попытка ещё не завершена'))
  return results(b, a)
}

function checkpoint(b: ContentBundle, s: State, courseId: string, questionId: string, body: Body) {
  const c = courseOf(b, courseId)
  const q = questionOf(c, questionId)
  let a = Object.values(s.attempts).find((x) => x.courseId === c.id && x.mode === 'checkpoint' && !x.finishedAt)
  if (!a) {
    a = {
      id: newId(),
      courseId: c.id,
      mode: 'checkpoint',
      plan: { questionIds: [], sections: null },
      startedAt: now(),
      finishedAt: null,
      contentVersion: b.contentVersion,
      answers: {},
    }
    s.attempts[a.id] = a
  }
  const g = saveAnswer(a, q, body.response)
  return { score: g.score, ...solution(q) }
}

/** Итоги: по секциям, по темам, разбор каждого вопроса (как в server/src/modules/attempts.ts). */
function results(b: ContentBundle, a: StoredAttempt) {
  const c = courseOf(b, a.courseId)
  const plan = a.plan
  const qById = new Map(c.questions.map((q) => [q.id, q]))
  const byQ = a.answers

  const items = plan.questionIds.map((qid) => {
    const q = qById.get(qid)
    const ans = byQ[qid]
    if (!q) return { questionId: qid, missing: true as const, score: ans?.score ?? null }
    return { questionId: qid, question: toPublicQuestion(q), response: ans?.response ?? null, score: ans?.score ?? null, ...solution(q) }
  })
  const scoreOf = (ids: string[]) => ids.reduce((sum, qid) => sum + (byQ[qid]?.score ?? 0), 0)

  const topicIds = [...new Set(plan.questionIds.map((qid) => qById.get(qid)?.topic).filter((t): t is string => Boolean(t)))]
  const byTopic = topicIds.map((topicId) => {
    const ids = plan.questionIds.filter((qid) => qById.get(qid)?.topic === topicId)
    return { topicId, title: c.topics.find((t) => t.id === topicId)?.title ?? topicId, score: scoreOf(ids), max: ids.length }
  })
  const sections = plan.sections?.map((sec) => {
    const score = scoreOf(sec.questionIds)
    const max = sec.questionIds.length
    return { ...sec, score, max, scaled: sec.points != null && max ? (score / max) * sec.points : null }
  })
  return {
    id: a.id,
    courseId: a.courseId,
    mode: a.mode,
    startedAt: a.startedAt,
    finishedAt: a.finishedAt,
    contentVersion: a.contentVersion,
    contentChanged: a.contentVersion !== b.contentVersion,
    score: scoreOf(plan.questionIds),
    maxScore: plan.questionIds.length,
    unanswered: plan.questionIds.filter((qid) => !byQ[qid]).length,
    /** Развёрнутые ответы без самооценки. */
    ungraded: plan.questionIds.filter((qid) => byQ[qid] && byQ[qid]!.score === null).length,
    sections: sections ?? null,
    byTopic,
    weakTopics: byTopic.filter((t) => t.max && t.score / t.max < 0.6).map((t) => t.topicId),
    items,
  }
}

/* ---------- Маршрутизация ---------- */

function dispatch(method: string, path: string, body: Body, b: ContentBundle, s: State): unknown {
  const p = path.split('?')[0]!
  let m: RegExpMatchArray | null

  if (method === 'GET' && p === '/meta') return { contentVersion: b.contentVersion, mode: b.mode, builtAt: b.builtAt }
  if (method === 'GET' && p === '/courses') return b.courses.map(summary)
  if (method === 'GET' && p === '/me') return { lastVisited: s.visited }
  if (method === 'POST' && p === '/reports') {
    const message = String(body.message ?? '').trim()
    if (message.length < 3) throw new ApiError(400, tr('сообщение слишком короткое'))
    const r: StoredReport = {
      id: newId(),
      courseId: String(body.courseId ?? ''),
      targetType: String(body.targetType ?? ''),
      targetId: String(body.targetId ?? ''),
      message: message.slice(0, 2000),
      createdAt: now(),
    }
    s.reports.push(r)
    return { id: r.id }
  }
  if (method === 'POST' && p === '/attempts') return startAttempt(b, s, body)
  if (method === 'GET' && (m = p.match(/^\/attempts\/([^/]+)$/))) return attemptResults(b, s, m[1]!)
  if (method === 'POST' && (m = p.match(/^\/attempts\/([^/]+)\/answers$/))) return answerAttempt(b, s, m[1]!, body)
  if (method === 'POST' && (m = p.match(/^\/attempts\/([^/]+)\/finish$/))) return finishAttempt(b, s, m[1]!)
  if (method === 'PATCH' && (m = p.match(/^\/notes\/([^/]+)$/))) return updateNote(s, m[1]!, body)
  if (method === 'DELETE' && (m = p.match(/^\/notes\/([^/]+)$/))) return deleteNote(s, m[1]!)
  if (method === 'POST' && (m = p.match(/^\/courses\/([^/]+)\/questions\/([^/]+)\/check$/))) return checkpoint(b, s, m[1]!, m[2]!, body)
  if (method === 'POST' && (m = p.match(/^\/courses\/([^/]+)\/topics\/([^/]+)\/progress$/))) return markTopic(b, s, m[1]!, m[2]!, body)
  if (method === 'GET' && (m = p.match(/^\/courses\/([^/]+)\/topics\/([^/]+)$/))) return topicDetail(courseOf(b, m[1]!), m[2]!)
  if (method === 'GET' && (m = p.match(/^\/courses\/([^/]+)\/glossary$/))) {
    return [...courseOf(b, m[1]!).glossary].sort((x, y) => x.term.localeCompare(y.term, 'ru')).map(publicTerm)
  }
  if (method === 'GET' && (m = p.match(/^\/courses\/([^/]+)\/materials$/))) {
    return courseOf(b, m[1]!).sources.map((x) => ({
      id: x.id,
      title: x.title,
      kind: x.kind,
      kindConfirmed: x.kindConfirmed,
      locator: x.locator,
      parts: x.parts,
      extraction: x.extraction,
      publishable: x.publishable,
      addedAt: x.addedAt,
    }))
  }
  if (method === 'GET' && (m = p.match(/^\/courses\/([^/]+)\/progress$/))) return courseProgress(s, courseOf(b, m[1]!))
  if (method === 'GET' && (m = p.match(/^\/courses\/([^/]+)\/notes$/))) {
    const courseId = m[1]!
    courseOf(b, courseId)
    return s.notes.filter((n) => n.courseId === courseId).sort((x, y) => x.createdAt.localeCompare(y.createdAt)).map(noteDto)
  }
  if (method === 'POST' && (m = p.match(/^\/courses\/([^/]+)\/notes$/))) return createNote(b, s, m[1]!, body)
  if (method === 'GET' && (m = p.match(/^\/courses\/([^/]+)$/))) return courseDetail(courseOf(b, m[1]!))
  throw new ApiError(404, tr('не найдено'))
}

/** Единая точка входа вместо сетевых запросов. Ошибки — ApiError с русским текстом (ключ перевода). */
export async function localApi<T>(method: string, path: string, body?: Body): Promise<T> {
  const b = await loadBundle()
  // после await всё синхронно: чтение состояния, изменение и запись не перемежаются с другими запросами
  const s = readState()
  const out = dispatch(method.toUpperCase(), path, body ?? {}, b, s)
  writeState(s)
  return out as T
}
