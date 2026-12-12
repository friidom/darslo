import type { ErrorRequestHandler } from 'express'
import { z, type ZodType } from 'zod'
import { InvalidResponse } from '@darslo/shared'

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

/** Проверка входных данных на границе доверия. */
export function parse<T>(schema: ZodType<T>, data: unknown): T {
  const r = schema.safeParse(data)
  if (!r.success) throw new HttpError(400, z.prettifyError(r.error))
  return r.data
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) return void res.status(err.status).json({ error: err.message })
  if (err instanceof InvalidResponse) return void res.status(400).json({ error: 'некорректный ответ' })
  if (err?.type === 'entity.parse.failed') return void res.status(400).json({ error: 'некорректный JSON' })
  console.error(err)
  res.status(500).json({ error: 'внутренняя ошибка сервера' })
}
