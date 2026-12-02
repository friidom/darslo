/**
 * Валидация и сборка контента.
 *   npm run content:build   — dev: все статусы кроме retired + демо-курс → content/.build/bundle.json
 *   npm run content:check   — только проверка, без записи
 *   npm run content:prod    — prod: только approved, без демо; обновляет content/id-lock.json
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildContent, type IdLock } from './lib/content.ts'

const root = join(import.meta.dirname, '..')
const contentDir = join(root, 'content')
const args = process.argv.slice(2)
const prod = args.includes('--prod')
const check = args.includes('--check')
const lockFile = join(contentDir, 'id-lock.json')
const lock: IdLock = existsSync(lockFile)
  ? JSON.parse(readFileSync(lockFile, 'utf8'))
  : { version: 1, ids: {} }

const {
  bundle,
  issues,
  lock: nextLock,
  stats,
} = buildContent({
  contentDir,
  prod,
  includeDemo: !prod && !args.includes('--no-demo'),
  lock,
})

const errors = issues.filter((i) => i.level === 'error')
const warns = issues.filter((i) => i.level === 'warn')
for (const i of [...errors, ...warns])
  console.log(`${i.level === 'error' ? '✖' : '⚠'} ${i.file}: ${i.msg}`)

console.log(
  `\n${prod ? 'prod' : 'dev'}: курсов ${stats.courses}, тем ${stats.topics}, вопросов ${stats.questions}, терминов ${stats.terms}` +
    ` · ошибок ${errors.length}, предупреждений ${warns.length}`,
)
if (errors.length) process.exit(1)

if (!check) {
  mkdirSync(join(contentDir, '.build'), { recursive: true })
  writeFileSync(join(contentDir, '.build', 'bundle.json'), JSON.stringify(bundle))
  console.log(`bundle ${bundle.contentVersion} → content/.build/bundle.json`)
  if (prod && JSON.stringify(nextLock) !== JSON.stringify(lock)) {
    writeFileSync(lockFile, JSON.stringify(nextLock, null, 2) + '\n')
    console.log('id-lock.json обновлён: новые опубликованные ID закреплены')
  }
}
