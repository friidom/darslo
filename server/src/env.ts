import { join, resolve } from 'node:path'
import { z } from 'zod'

export const ROOT = resolve(import.meta.dirname, '..', '..')
try {
  process.loadEnvFile(join(ROOT, '.env'))
} catch {}

const Env = z.object({
  DATABASE_URL: z.string().min(1, 'не задан — скопируйте .env.example в .env'),
  SESSION_SECRET: z.string().min(16, 'минимум 16 символов'),
  ADMIN_PASSWORD: z.string().default(''),
  PORT: z.coerce.number().int().default(4000),
  CONTENT_BUNDLE: z.string().default('content/.build/bundle.json'),
  /** Если задан и существует — API раздаёт собранный web (один домен на Render). */
  WEB_DIST: z.string().default(''),
  NODE_ENV: z.string().default('development'),
})

const parsed = Env.safeParse(process.env)
if (!parsed.success) {
  for (const i of parsed.error.issues) console.error(`✖ env ${i.path.join('.')}: ${i.message}`)
  process.exit(1)
}
export const env = parsed.data
export const isProd = env.NODE_ENV === 'production'
