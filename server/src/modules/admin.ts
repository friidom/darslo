import { timingSafeEqual } from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { course } from '../content.ts'
import { db } from '../db.ts'
import { env } from '../env.ts'
import { HttpError, parse } from '../http.ts'

/** Минимальный admin API (D8): сообщения об ошибках и качество вопросов. Basic auth, логин admin. */
export const adminRoutes = Router()

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

adminRoutes.use((req, res, next) => {
  if (!env.ADMIN_PASSWORD) throw new HttpError(404, 'admin API выключен (ADMIN_PASSWORD не задан)')
  const [scheme, value] = (req.headers.authorization ?? '').split(' ')
  const given = scheme === 'Basic' && value ? Buffer.from(value, 'base64').toString() : ''
  if (!safeEqual(given, `admin:${env.ADMIN_PASSWORD}`)) {
    res.set('WWW-Authenticate', 'Basic realm="darslo-admin"')
    throw new HttpError(401, 'нужна авторизация')
  }
  next()
})

const Status = z.enum(['open', 'resolved', 'dismissed'])

adminRoutes.get('/reports', async (req, res) => {
  const status = parse(Status.default('open'), req.query.status)
  res.json(await db.report.findMany({ where: { status }, orderBy: { createdAt: 'desc' }, take: 200 }))
})

adminRoutes.patch('/reports/:id', async (req, res) => {
  const { status } = parse(z.object({ status: Status }), req.body)
  await db.report.update({ where: { id: req.params.id }, data: { status } })
  res.json({ ok: true })
})

/** Качество вопросов: сколько ответов, средний балл, открытые жалобы. */
adminRoutes.get('/courses/:courseId/question-stats', async (req, res) => {
  const c = course(req.params.courseId)
  const [answers, reports] = await Promise.all([
    db.answer.groupBy({
      by: ['questionId'],
      where: { courseId: c.id, score: { not: null } },
      _avg: { score: true },
      _count: { _all: true },
    }),
    db.report.groupBy({
      by: ['targetId'],
      where: { courseId: c.id, targetType: 'question', status: 'open' },
      _count: { _all: true },
    }),
  ])
  const a = new Map(answers.map((x) => [x.questionId, x]))
  const r = new Map(reports.map((x) => [x.targetId, x._count._all]))
  res.json(
    c.questions.map((q) => ({
      id: q.id,
      topic: q.topic,
      type: q.type,
      reviewStatus: q.review.status,
      answers: a.get(q.id)?._count._all ?? 0,
      avgScore: a.get(q.id)?._avg.score ?? null,
      openReports: r.get(q.id) ?? 0,
    })),
  )
})
