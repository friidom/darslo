// Кладёт собранный контент в web/public/data: Vite отдаёт его как статический файл, статическая версия читает его оттуда.
// Запускается перед dev/build. Сначала `npm run content:build` в корне.
// Файл публичный целиком, поэтому здесь убираем то, что сервер никогда не отдавал: служебные поля источников
// (имена файлов, заметки о правах и происхождении, размеры) и exam.sources. Остальное — как в API.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const src = new URL('../../content/.build/bundle.json', import.meta.url)
const dstDir = new URL('../public/data/', import.meta.url)
// те же поля, что отдаёт GET /courses/:id/materials
const SOURCE_PUBLIC = ['id', 'title', 'kind', 'kindConfirmed', 'locator', 'parts', 'extraction', 'publishable', 'addedAt']

if (!existsSync(src)) {
  console.error('Нет content/.build/bundle.json. Сначала запусти `npm run content:build` в корне репозитория.')
  process.exit(1)
}

const bundle = JSON.parse(readFileSync(src, 'utf8'))
for (const c of bundle.courses) {
  c.sources = c.sources.map((s) => Object.fromEntries(SOURCE_PUBLIC.filter((k) => k in s).map((k) => [k, s[k]])))
  if (c.exam) delete c.exam.sources
}

mkdirSync(dstDir, { recursive: true })
writeFileSync(new URL('bundle.json', dstDir), JSON.stringify(bundle))
console.log('bundle.json → web/public/data/ (служебные поля источников убраны)')
