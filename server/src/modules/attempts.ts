import { Router, type Response } from 'express'
import { z } from 'zod'
import { Slug, toPublicQuestion, type Question } from '@darslo/shared'
import { content, course, question } from '../content.ts'
import { db } from '../db.ts'
import { grade, solution } from '../grading.ts'
import { HttpError, parse } from '../http.ts'
import { requireUser, userId } from '../session.ts'

export const attemptRoutes = Router()

type Section = { id: string; title: string; points: number | null; requested: number; questionIds: string[] }
type Plan = { questionIds: string[]; sections: Section[] | null }

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

const Start = z.object({
  courseId: Slug,
  mode: z.enum(['practice', 'exam']),
  topicIds: z.array(Slug).max(500).optional(),
  count: z.number().int().min(1).max(50).default(10),
})

attemptRoutes.post('/attempts', async (req, res) => {
  const body = parse(Start, req.body)
  const c = course(body.courseId)
  let plan: Plan
  if (body.mode === 'practice') {
    const pool = c.questions.filter((q) => !body.topicIds?.length || body.topicIds.includes(q.topic))
    if (!pool.length) throw new HttpError(409, 'по выбранным темам пока нет вопросов')
    plan = { questionIds: shuffle(pool).slice(0, body.count).map((q) => q.id), sections: null }
  } else {
    // Симулятор собирается строго по blueprint курса (D5)
    const bp = c.blueprint
    if (!bp?.sections.length) throw new HttpError(409, 'формат экзамена ещё не задан (exam-blueprint.yaml)')
    const used = new Set<string>()
    const sections: Section[] = bp.sections.map((s) => {
      const allowed = s.units.length ? new Set(c.units.filter((u) => s.units.includes(u.id)).flatMap((u) => u.topics)) : null
      const picked = shuffle(
        c.questions.filter((q) => s.types.includes(q.type) && !used.has(q.id) && (!allowed || allowed.has(q.topic))),
      ).slice(0, s.count)
      picked.forEach((q) => used.add(q.id))
      return { id: s.id, title: s.title, points: s.points ?? null, requested: s.count, questionIds: picked.map((q) => q.id) }
    })
    plan = { questionIds: sections.flatMap((s) => s.questionIds), sections }
    if (!plan.questionIds.length) throw new HttpError(409, 'для экзамена пока нет вопросов')
  }
  const uid = await requireUser(res)
  const attempt = await db.attempt.create({
    data: { userId: uid, courseId: c.id, mode: body.mode, plan, contentVersion: content().contentVersion },
  })
  res.status(201).json({
    id: attempt.id,
    mode: body.mode,
    courseId: c.id,
    durationMinutes: body.mode === 'exam' ? (c.blueprint?.durationMinutes ?? null) : null,
    sections: plan.sections,
    questions: plan.questionIds.map((id) => toPublicQuestion(question(c.id, id))),
  })
})

async function ownAttempt(id: string, res: Response) {
  const uid = userId(res)
  const a = uid ? await db.attempt.findFirst({ where: { id, userId: uid } }) : null
  if (!a) throw new HttpError(404, 'попытка не найдена')
  return a
}

const AnswerBody = z.object({
  questionId: Slug,
  response: z.unknown(),
  timeMs: z.number().int().min(0).max(3_600_000).optional(),
})

async function saveAnswer(attemptId: string, uid: string, courseId: string, q: Question, raw: unknown, timeMs?: number) {
  const g = grade(q, raw)
  const data = { response: g.response as object, score: g.score, timeMs: timeMs ?? null }
  await db.answer.upsert({
    where: { attemptId_questionId: { attemptId, questionId: q.id } },
    create: { attemptId, userId: uid, courseId, questionId: q.id, topicId: q.topic, ...data },
    update: data,
  })
  return g
}

attemptRoutes.post('/attempts/:id/answers', async (req, res) => {
  const body = parse(AnswerBody, req.body)
  const a = await ownAttempt(req.params.id, res)
  const plan = a.plan as Plan
  if (!plan.questionIds.includes(body.questionId)) throw new HttpError(400, 'вопрос не из этой попытки')
  const q = question(a.courseId, body.questionId)
  // после завершения можно только оценить себя по развёрнутым ответам
  if (a.finishedAt && q.type !== 'open') throw new HttpError(409, 'попытка завершена')
  const g = await saveAnswer(a.id, a.userId, a.courseId, q, body.response, body.timeMs)
  if (a.finishedAt) {
    const r = await results(a.id)
    await db.attempt.update({ where: { id: a.id }, data: { score: r.score } })
    return void res.json(r)
  }
  if (a.mode === 'exam') return void res.json({ saved: true })
  res.json({ score: g.score, ...solution(q) })
})

attemptRoutes.post('/attempts/:id/finish', async (req, res) => {
  const a = await ownAttempt(req.params.id, res)
  const r = await results(a.id)
  if (!a.finishedAt)
    await db.attempt.update({ where: { id: a.id }, data: { finishedAt: new Date(), score: r.score, maxScore: r.maxScore } })
  res.json({ ...r, finishedAt: a.finishedAt ?? new Date() })
})

attemptRoutes.get('/attempts/:id', async (req, res) => {
  const a = await ownAttempt(req.params.id, res)
  if (!a.finishedAt) throw new HttpError(409, 'попытка ещё не завершена')
  res.json(await results(a.id))
})

/** Чекпоинт внутри урока: проверка одного вопроса, ответ копится в checkpoint-попытке. */
attemptRoutes.post('/courses/:courseId/questions/:questionId/check', async (req, res) => {
  const c = course(req.params.courseId)
  const q = question(c.id, req.params.questionId)
  const raw = parse(z.object({ response: z.unknown() }), req.body).response
  const uid = await requireUser(res)
  const open = await db.attempt.findFirst({ where: { userId: uid, courseId: c.id, mode: 'checkpoint', finishedAt: null } })
  const attempt =
    open ??
    (await db.attempt.create({
      data: { userId: uid, courseId: c.id, mode: 'checkpoint', plan: { questionIds: [], sections: null }, contentVersion: content().contentVersion },
    }))
  const g = await saveAnswer(attempt.id, uid, c.id, q, raw)
  res.json({ score: g.score, ...solution(q) })
})

/** Итоги: по секциям, по темам, разбор каждого вопроса. Вопрос, снятый с публикации, помечается missing. */
async function results(id: string) {
  const a = await db.attempt.findUniqueOrThrow({ where: { id }, include: { answers: true } })
  const plan = a.plan as Plan
  const c = course(a.courseId)
  const byQ = new Map(a.answers.map((x) => [x.questionId, x]))
  const qById = new Map(c.questions.map((q) => [q.id, q]))

  const items = plan.questionIds.map((qid) => {
    const q = qById.get(qid)
    const ans = byQ.get(qid)
    if (!q) return { questionId: qid, missing: true as const, score: ans?.score ?? null }
    return { questionId: qid, question: toPublicQuestion(q), response: ans?.response ?? null, score: ans?.score ?? null, ...solution(q) }
  })
  const scoreOf = (ids: string[]) => ids.reduce((s, qid) => s + (byQ.get(qid)?.score ?? 0), 0)

  const topicIds = [...new Set(plan.questionIds.map((qid) => qById.get(qid)?.topic).filter((t): t is string => Boolean(t)))]
  const byTopic = topicIds.map((topicId) => {
    const ids = plan.questionIds.filter((qid) => qById.get(qid)?.topic === topicId)
    return { topicId, title: c.topics.find((t) => t.id === topicId)?.title ?? topicId, score: scoreOf(ids), max: ids.length }
  })
  const sections = plan.sections?.map((s) => {
    const score = scoreOf(s.questionIds)
    const max = s.questionIds.length
    return { ...s, score, max, scaled: s.points != null && max ? (score / max) * s.points : null }
  })
  return {
    id: a.id,
    courseId: a.courseId,
    mode: a.mode,
    startedAt: a.startedAt,
    finishedAt: a.finishedAt,
    contentVersion: a.contentVersion,
    contentChanged: a.contentVersion !== content().contentVersion,
    score: scoreOf(plan.questionIds),
    maxScore: plan.questionIds.length,
    unanswered: plan.questionIds.filter((qid) => !byQ.has(qid)).length,
    /** Развёрнутые ответы без самооценки. */
    ungraded: plan.questionIds.filter((qid) => byQ.has(qid) && byQ.get(qid)!.score === null).length,
    sections: sections ?? null,
    byTopic,
    weakTopics: byTopic.filter((t) => t.max && t.score / t.max < 0.6).map((t) => t.topicId),
    items,
  }
}
