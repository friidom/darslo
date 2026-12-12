import { Router } from 'express'
import { toPublicQuestion, type CompiledCourse, type GlossaryEntry } from '@darslo/shared'
import { content, course } from '../content.ts'
import { HttpError } from '../http.ts'

/** Чтение контента. Ответы на вопросы сюда не попадают. */
export const contentRoutes = Router()

const summary = (c: CompiledCourse) => ({
  id: c.id,
  title: c.title,
  shortTitle: c.shortTitle ?? null,
  description: c.description,
  language: c.language,
  demo: c.demo,
  status: c.status,
  exam: { ...c.exam, sources: undefined },
  topicsCount: c.topics.length,
  questionsCount: c.questions.length,
  termsCount: c.glossary.length,
  firstTopicId: c.topics[0]?.id ?? null,
})

const publicTerm = (g: GlossaryEntry) => ({
  slug: g.slug,
  term: g.term,
  definition: g.definition,
  translations: g.translations,
  reviewStatus: g.review.status,
})

contentRoutes.get('/meta', (_req, res) => {
  const b = content()
  res.json({ contentVersion: b.contentVersion, mode: b.mode, builtAt: b.builtAt })
})

contentRoutes.get('/courses', (_req, res) => {
  res.json(content().courses.map(summary))
})

contentRoutes.get('/courses/:courseId', (req, res) => {
  const c = course(req.params.courseId)
  res.json({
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
  })
})

contentRoutes.get('/courses/:courseId/topics/:topicId', (req, res) => {
  const c = course(req.params.courseId)
  const i = c.topics.findIndex((t) => t.id === req.params.topicId)
  const t = c.topics[i]
  if (!t) throw new HttpError(404, 'тема не найдена')
  const slugs = new Set([...t.terms, ...[...t.body.matchAll(/\]\(term:([a-z0-9-]+)\)/g)].map((m) => m[1])])
  const checkpointIds = new Set([...t.body.matchAll(/```question\s+([a-z0-9-]+)/g)].map((m) => m[1]))
  const srcById = new Map(c.sources.map((s) => [s.id, s]))
  const brief = (x?: { id: string; title: string }) => (x ? { id: x.id, title: x.title } : null)
  res.json({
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
  })
})

contentRoutes.get('/courses/:courseId/glossary', (req, res) => {
  const c = course(req.params.courseId)
  res.json([...c.glossary].sort((a, b) => a.term.localeCompare(b.term, 'ru')).map(publicTerm))
})

contentRoutes.get('/courses/:courseId/materials', (req, res) => {
  const c = course(req.params.courseId)
  res.json(
    c.sources.map((s) => ({
      id: s.id,
      title: s.title,
      kind: s.kind,
      kindConfirmed: s.kindConfirmed,
      locator: s.locator,
      parts: s.parts,
      extraction: s.extraction,
      publishable: s.publishable,
      addedAt: s.addedAt,
    })),
  )
})
