/** npm run course:new -- <course-id> — создаёт content/courses/<course-id> из шаблона. */
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Slug } from '@darslo/shared'

const root = join(import.meta.dirname, '..')
const id = process.argv[2] ?? ''

if (!Slug.safeParse(id).success) {
  console.error(
    'Использование: npm run course:new -- <course-id>\nID — латиница в нижнем регистре и дефисы, например: data-structures',
  )
  process.exit(1)
}
const dest = join(root, 'content', 'courses', id)
if (existsSync(dest)) {
  console.error(`Курс уже существует: content/courses/${id}`)
  process.exit(1)
}

cpSync(join(root, 'content', '_template'), dest, { recursive: true })
const courseFile = join(dest, 'course.yaml')
writeFileSync(courseFile, readFileSync(courseFile, 'utf8').replace('__COURSE_ID__', id))

console.log(`Создан content/courses/${id}

Дальше:
  1. npm run ingest -- add <папка с документами> --course ${id}
  2. Заполните course.yaml по силлабусу (title, language, exam.*)
  3. npm run content:check`)
