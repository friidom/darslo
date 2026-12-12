import { Router } from 'express'
import { z } from 'zod'
import { Slug } from '@darslo/shared'
import { course } from '../content.ts'
import { db } from '../db.ts'
import { HttpError, parse } from '../http.ts'
import { requireUser, userId } from '../session.ts'

/** Личные заметки и выделения в уроках. Привязаны к анонимной сессии (cookie), как и прогресс. */
export const noteRoutes = Router()

const MAX_NOTES = 2000
const select = { id: true, topicId: true, quote: true, occurrence: true, text: true, createdAt: true, updatedAt: true }

const NewNote = z
  .object({
    topicId: Slug,
    quote: z.string().trim().max(1000).default(''),
    occurrence: z.number().int().min(0).max(10_000).default(0),
    text: z.string().trim().max(5000).default(''),
  })
  .refine((n) => n.quote || n.text, 'пустая заметка')

noteRoutes.get('/courses/:courseId/notes', async (req, res) => {
  const { courseId } = req.params
  course(courseId)
  const uid = userId(res)
  res.json(uid ? await db.note.findMany({ where: { userId: uid, courseId }, orderBy: { createdAt: 'asc' }, select }) : [])
})

noteRoutes.post('/courses/:courseId/notes', async (req, res) => {
  const { courseId } = req.params
  const body = parse(NewNote, req.body)
  if (!course(courseId).topics.some((t) => t.id === body.topicId)) throw new HttpError(404, 'тема не найдена')
  const uid = await requireUser(res)
  if ((await db.note.count({ where: { userId: uid } })) >= MAX_NOTES) throw new HttpError(409, `не больше ${MAX_NOTES} заметок`)
  res.status(201).json(await db.note.create({ data: { ...body, userId: uid, courseId }, select }))
})

noteRoutes.patch('/notes/:id', async (req, res) => {
  const { text } = parse(z.object({ text: z.string().trim().max(5000) }), req.body)
  const uid = userId(res)
  const { count } = uid ? await db.note.updateMany({ where: { id: req.params.id, userId: uid }, data: { text } }) : { count: 0 }
  if (!count) throw new HttpError(404, 'заметка не найдена')
  res.json({ ok: true })
})

noteRoutes.delete('/notes/:id', async (req, res) => {
  const uid = userId(res)
  const { count } = uid ? await db.note.deleteMany({ where: { id: req.params.id, userId: uid } }) : { count: 0 }
  if (!count) throw new HttpError(404, 'заметка не найдена')
  res.json({ ok: true })
})
