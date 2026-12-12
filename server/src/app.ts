import express from 'express'
import { content } from './content.ts'
import { db } from './db.ts'
import { errorHandler, HttpError } from './http.ts'
import { adminRoutes } from './modules/admin.ts'
import { attemptRoutes } from './modules/attempts.ts'
import { contentRoutes } from './modules/content.ts'
import { noteRoutes } from './modules/notes.ts'
import { progressRoutes } from './modules/progress.ts'
import { reportRoutes } from './modules/reports.ts'
import { session } from './session.ts'

/** Modular monolith: каждый модуль — свой Router, общий только content/db/session. */
export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1)
  app.use(express.json({ limit: '100kb' }))
  app.use(session)

  const api = express.Router()
  api.get('/health', async (_req, res) => {
    const up = await db.$queryRaw`SELECT 1`.then(() => true, () => false)
    const b = content()
    res.status(up ? 200 : 503).json({ ok: up, db: up ? 'up' : 'down', contentVersion: b.contentVersion, mode: b.mode })
  })
  api.use(contentRoutes, progressRoutes, attemptRoutes, reportRoutes, noteRoutes)
  api.use('/admin', adminRoutes)
  api.use(() => {
    throw new HttpError(404, 'не найдено')
  })

  app.use('/api', api)
  app.use(errorHandler)
  return app
}
