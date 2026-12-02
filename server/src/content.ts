import { existsSync, readFileSync, watchFile } from 'node:fs'
import { resolve } from 'node:path'
import type { CompiledCourse, ContentBundle, Question } from '@darslo/shared'
import { env, isProd, ROOT } from './env.ts'
import { HttpError } from './http.ts'

const file = resolve(ROOT, env.CONTENT_BUNDLE)
let bundle: ContentBundle
let questionIndex = new Map<string, Map<string, Question>>()

function load() {
  if (!existsSync(file)) {
    console.error(`✖ нет ${env.CONTENT_BUNDLE} — запустите npm run content:build`)
    process.exit(1)
  }
  bundle = JSON.parse(readFileSync(file, 'utf8'))
  questionIndex = new Map(bundle.courses.map((c) => [c.id, new Map(c.questions.map((q) => [q.id, q]))]))
  console.log(`content ${bundle.contentVersion} (${bundle.mode}): курсов ${bundle.courses.length}`)
}
load()
// dev: npm run content:build подхватывается без перезапуска сервера
if (!isProd) watchFile(file, { interval: 1000 }, load)

export const content = () => bundle

export function course(id: string): CompiledCourse {
  const c = bundle.courses.find((x) => x.id === id)
  if (!c) throw new HttpError(404, 'курс не найден')
  return c
}

export function question(courseId: string, questionId: string): Question {
  const q = questionIndex.get(courseId)?.get(questionId)
  if (!q) throw new HttpError(404, 'вопрос не найден')
  return q
}
