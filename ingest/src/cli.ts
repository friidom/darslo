/**
 * npm run ingest -- add <файлы/папки…> --course <id> [--kind lecture] [--origin local-inbox] [--force]
 * npm run ingest -- list [--course <id>]
 * npm run ingest -- show <sha256-префикс> [--part N]
 * npm run ingest -- export <course-id>      → storage/exports/<course>.md (весь текст с номерами страниц)
 */
import { existsSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import YAML from 'yaml'
import { DocKind, SourceManifest } from '@darslo/shared'
import { LocalFolderAdapter } from './adapters.ts'
import { detectOcr } from './extract.ts'
import { ingest } from './pipeline.ts'
import { findId, loadExtracted, loadIndex, storePaths } from './store.ts'
import { readFileSync } from 'node:fs'

const root = resolve(import.meta.dirname, '..', '..')
const storageDir = process.env.DARSLO_STORAGE ?? join(root, 'storage')
const contentDir = join(root, 'content')
const short = (id: string) => id.slice(7, 19)

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    course: { type: 'string' },
    kind: { type: 'string' },
    origin: { type: 'string', default: 'local-inbox' },
    part: { type: 'string' },
    force: { type: 'boolean', default: false },
  },
})
const [cmd, ...rest] = positionals

async function main() {
  switch (cmd) {
    case 'add': {
      if (!rest.length) throw new Error('укажите файлы или папки: npm run ingest -- add storage/inbox --course <id>')
      const missing = rest.filter((p) => !existsSync(p))
      if (missing.length) throw new Error(`не найдено: ${missing.join(', ')}`)
      const kind = values.kind ? DocKind.parse(values.kind) : undefined
      const ocr = detectOcr()
      if (!ocr.image) console.log('ℹ OCR выключен (tesseract не найден): сканы будут помечены needs-ocr. brew install tesseract tesseract-lang poppler')
      else if (!ocr.pdf) console.log('ℹ OCR для PDF выключен (pdftoppm не найден): brew install poppler')
      const results = await ingest(new LocalFolderAdapter(rest, values.origin), {
        storageDir,
        contentDir,
        course: values.course,
        kind,
        force: values.force,
      })
      for (const r of results) {
        const icon = { added: '✓', reextracted: '↻', duplicate: '=', skipped: '–', failed: '✖' }[r.status]
        const ocrNote = r.needsOcr?.length ? ` · нужен OCR: ${r.needsOcr.join(', ')}` : ''
        const what = r.id ? `${short(r.id)} · ${r.kind} (${Math.round((r.confidence ?? 0) * 100)}%) · частей ${r.parts}` : ''
        console.log(`${icon} ${r.fileName}  ${what}${ocrNote}${r.message ? ` · ${r.message}` : ''}${r.status === 'duplicate' ? ' · дубликат (sha256)' : ''}`)
      }
      if (values.course) console.log(`\nManifest: content/courses/${values.course}/sources/manifest.yaml — проверьте title, kind (kindConfirmed: true) и publishable.`)
      else console.log('\nКурс не указан (--course): файлы сохранены, manifest не изменён.')
      break
    }
    case 'list': {
      const index = loadIndex(storePaths(storageDir))
      const rows = Object.values(index).filter((e) => !values.course || e.courses.includes(values.course))
      if (!rows.length) console.log('storage пуст. Добавьте документы: npm run ingest -- add <папка> --course <id>')
      for (const e of rows)
        console.log(`${short(e.id)}  ${e.fileNames[0]}  · ${e.locator} ×${e.parts}${e.needsOcr.length ? ` · OCR: ${e.needsOcr.join(',')}` : ''}  · ${e.courses.join(', ') || 'без курса'}`)
      break
    }
    case 'show': {
      const store = storePaths(storageDir)
      const id = findId(loadIndex(store), rest[0] ?? '')
      if (!id) throw new Error('укажите уникальный префикс sha256 (см. npm run ingest -- list)')
      const x = loadExtracted(store, id)!
      const parts = values.part ? x.parts.filter((p) => p.n === Number(values.part)) : x.parts
      for (const p of parts) console.log(`\n=== ${x.fileName} · ${x.locator} ${p.n}${p.label ? ` · ${p.label}` : ''} · ${p.method} ===\n${p.text || '(нет текста)'}`)
      break
    }
    case 'export': {
      const course = rest[0]
      if (!course) throw new Error('укажите курс: npm run ingest -- export <course-id>')
      const store = storePaths(storageDir)
      const mf = join(contentDir, 'courses', course, 'sources', 'manifest.yaml')
      const manifest = SourceManifest.parse(YAML.parse(readFileSync(mf, 'utf8')) ?? {})
      const out = [`# Источники курса ${course}`, '', 'Ссылка в контенте: `sources: [{ sourceId: "<id>", pages: "<N>" }]`', '']
      for (const s of manifest.sources) {
        const x = loadExtracted(store, s.id)
        out.push(`## ${s.title}`, '', `- id: \`${s.id}\``, `- тип: ${s.kind}${s.kindConfirmed ? '' : ' (не подтверждён)'} · ${s.locator} ×${s.parts}`, '')
        for (const p of x?.parts ?? []) out.push(`### ${s.locator} ${p.n}${p.label ? ` — ${p.label}` : ''}`, '', p.text || '_(нет текста — нужен OCR)_', '')
      }
      const file = join(store.exports, `${course}.md`)
      writeFileSync(file, out.join('\n'))
      console.log(`→ ${file} (не коммитится)`)
      break
    }
    default:
      console.log(readFileSync(import.meta.filename, 'utf8').split('*/')[0]!.replace('/**', 'Darslo ingest:'))
  }
}

main().catch((e: Error) => {
  console.error(`✖ ${e.message}`)
  process.exit(1)
})
