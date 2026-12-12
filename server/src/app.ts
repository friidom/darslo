import { existsSync } from 'node:fs'
import { join } from 'node:path'
import express from 'express'
import { content } from './content.ts'
import { db } from './db.ts'
import { env } from './env.ts'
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

  // Один домен (Render): собранный web отдаём с того же сервера. Без WEB_DIST поведение прежнее.
  const dist = env.WEB_DIST
  if (dist && existsSync(join(dist, 'index.html'))) {
    app.use((_req, res, next) => {
      res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' })
      next()
    })
    app.use('/assets', express.static(join(dist, 'assets'), { immutable: true, maxAge: '1y' }))
    app.use('/assets', (_req, res) => void res.status(404).end())
    app.use(express.static(dist, { index: false }))
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next()
      res.set('Cache-Control', 'no-cache')
      res.sendFile(join(dist, 'index.html'), (err) => err && next(err))
    })
  }
  app.use(errorHandler)
  return app
}
