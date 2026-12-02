import { Router } from 'express'
import { z } from 'zod'
import { Slug } from '@darslo/shared'
import { content, course } from '../content.ts'
import { db } from '../db.ts'
import { HttpError, parse } from '../http.ts'
import { requireUser } from '../session.ts'

export const reportRoutes = Router()

const ReportBody = z.object({
  courseId: Slug,
  targetType: z.enum(['topic', 'question', 'term']),
  targetId: z.string().min(1).max(100),
  message: z.string().trim().min(3).max(2000),
})

// ponytail: лимит в памяти процесса (5 сообщений / 10 мин на IP); при нескольких инстансах — limit_req в nginx
const WINDOW = 10 * 60 * 1000
const hits = new Map<string, number[]>()

reportRoutes.post('/reports', async (req, res) => {
  const now = Date.now()
  const key = req.ip ?? 'unknown'
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW)
  if (recent.length >= 5) throw new HttpError(429, 'слишком много сообщений, попробуйте позже')
  hits.set(key, [...recent, now])

  const body = parse(ReportBody, req.body)
  course(body.courseId)
  const uid = await requireUser(res)
  const r = await db.report.create({ data: { ...body, userId: uid, contentVersion: content().contentVersion } })
  res.status(201).json({ id: r.id })
})
