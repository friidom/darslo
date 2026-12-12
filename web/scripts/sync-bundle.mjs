// Кладёт собранный контент в web/public/data: Vite отдаёт его как статический файл, статическая версия читает его оттуда.
// Запускается перед dev/build. Сначала `npm run content:build` в корне.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'

const src = new URL('../../content/.build/bundle.json', import.meta.url)
const dstDir = new URL('../public/data/', import.meta.url)

if (!existsSync(src)) {
  console.error('Нет content/.build/bundle.json. Сначала запусти `npm run content:build` в корне репозитория.')
  process.exit(1)
}
mkdirSync(dstDir, { recursive: true })
copyFileSync(src, new URL('bundle.json', dstDir))
console.log('bundle.json → web/public/data/')
