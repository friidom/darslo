import { Router } from 'express'
import { z } from 'zod'
import { readiness, topicMastery, type Mastery } from '@darslo/shared'
import { course } from '../content.ts'
import { db } from '../db.ts'
import { HttpError, parse } from '../http.ts'
import { requireUser, userId } from '../session.ts'

export const progressRoutes = Router()

export type TopicProgressDto = { read: boolean; mastery: Mastery; answered: number; recentAvg: number | null }

export async function courseProgress(uid: string | null, courseId: string) {
  const c = course(courseId)
  const read = new Set<string>()
  const scores = new Map<string, number[]>()
  if (uid) {
    const [progress, answers] = await Promise.all([
      db.topicProgress.findMany({ where: { userId: uid, courseId }, select: { topicId: true, readAt: true } }),
      db.answer.findMany({
        where: { userId: uid, courseId, score: { not: null } },
        orderBy: { createdAt: 'desc' },
        select: { topicId: true, score: true },
        take: 3000,
      }),
    ])
    for (const p of progress) if (p.readAt) read.add(p.topicId)
    for (const a of answers.reverse()) scores.set(a.topicId, [...(scores.get(a.topicId) ?? []), a.score!])
  }
  const topics: Record<string, TopicProgressDto> = {}
  for (const t of c.topics) {
    const s = scores.get(t.id) ?? []
    const last = s.slice(-10)
    topics[t.id] = {
      read: read.has(t.id),
      mastery: topicMastery(s, read.has(t.id)),
      answered: s.length,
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

progressRoutes.get('/courses/:courseId/progress', async (req, res) => {
  res.json(await courseProgress(userId(res), req.params.courseId))
})

/** Открытие урока (для «Продолжить») и отметка «изучено». */
progressRoutes.post('/courses/:courseId/topics/:topicId/progress', async (req, res) => {
  const { courseId, topicId } = req.params
  if (!course(courseId).topics.some((t) => t.id === topicId)) throw new HttpError(404, 'тема не найдена')
  const { read } = parse(z.object({ read: z.boolean().optional() }), req.body ?? {})
  const uid = await requireUser(res)
  const readAt = read === undefined ? undefined : read ? new Date() : null
  await db.topicProgress.upsert({
    where: { userId_courseId_topicId: { userId: uid, courseId, topicId } },
    create: { userId: uid, courseId, topicId, readAt: readAt ?? null },
    update: { readAt, updatedAt: new Date() },
  })
  res.json({ ok: true })
})

progressRoutes.get('/me', async (_req, res) => {
  const uid = userId(res)
  const last = uid
    ? await db.topicProgress.findFirst({ where: { userId: uid }, orderBy: { updatedAt: 'desc' } })
    : null
  res.json({ anonymous: true, known: Boolean(uid), lastVisited: last ? { courseId: last.courseId, topicId: last.topicId } : null })
})
