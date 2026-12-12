import { createHmac, timingSafeEqual } from 'node:crypto'
import type { Request, RequestHandler, Response } from 'express'
import { db } from './db.ts'
import { env } from './env.ts'

/** Анонимная сессия: подписанный httpOnly cookie с id пользователя. Без паролей и email (D3). */
const COOKIE = 'darslo_uid'
const YEAR = 365 * 24 * 3600 * 1000

const sign = (id: string) => createHmac('sha256', env.SESSION_SECRET).update(id).digest('base64url')

function verify(value: string): string | null {
  const dot = value.lastIndexOf('.')
  if (dot < 1) return null
  const id = value.slice(0, dot)
  const a = Buffer.from(value.slice(dot + 1))
  const b = Buffer.from(sign(id))
  return a.length === b.length && timingSafeEqual(a, b) ? id : null
}

function readCookie(req: Request, name: string): string | null {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return decodeURIComponent(v.join('='))
  }
  return null
}

/** Кладёт userId в res.locals, если cookie валиден. Пользователь в БД создаётся только при первой записи. */
export const session: RequestHandler = (req, res, next) => {
  const raw = readCookie(req, COOKIE)
  res.locals.userId = raw ? verify(raw) : null
  next()
}

export const userId = (res: Response): string | null => res.locals.userId ?? null

export async function requireUser(res: Response): Promise<string> {
  const existing = userId(res)
  if (existing) {
    const found = await db.user.findUnique({ where: { id: existing }, select: { id: true } })
    if (found) return found.id
  }
  const user = await db.user.create({ data: {} })
  res.cookie(COOKIE, `${user.id}.${sign(user.id)}`, {
    httpOnly: true,
    sameSite: 'lax',
    // по фактическому протоколу (trust proxy + X-Forwarded-Proto): локальный Docker по http, прод за TLS
    secure: res.req.secure,
    maxAge: YEAR,
    path: '/',
  })
  res.locals.userId = user.id
  return user.id
}
