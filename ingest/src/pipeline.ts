import { existsSync } from 'node:fs'
import { extname, join } from 'node:path'
import type { DocKind, SourceDoc } from '@darslo/shared'
import type { SourceAdapter } from './adapters.ts'
import { classify } from './classify.ts'
import { detectOcr, extract, SUPPORTED, type Extracted } from './extract.ts'
import {
  loadExtracted,
  loadIndex,
  saveExtracted,
  saveIndex,
  saveOriginal,
  sha256,
  storePaths,
  upsertManifest,
} from './store.ts'

export { LocalFolderAdapter, type SourceAdapter } from './adapters.ts'

export type IngestOptions = {
  storageDir: string
  contentDir: string
  course?: string
  kind?: DocKind
  /** Переизвлечь уже известные файлы (например, после установки tesseract). */
  force?: boolean
}

export type IngestResult = {
  fileName: string
  id?: string
  status: 'added' | 'duplicate' | 'reextracted' | 'skipped' | 'failed'
  kind?: DocKind
  confidence?: number
  parts?: number
  needsOcr?: number[]
  message?: string
}

const extractionStatus = (x: Extracted): SourceDoc['extraction'] => {
  if (x.error || !x.parts.length) return 'failed'
  if (x.needsOcr.length === x.parts.length) return 'needs-ocr'
  if (x.needsOcr.length) return 'partial-ocr'
  return x.parts.some((p) => p.method === 'ocr') ? 'ocr' : 'text'
}

const titleFrom = (fileName: string, meta?: string) =>
  meta && meta.length > 3 && !/^(untitled|microsoft|document)/i.test(meta)
    ? meta
    : fileName.replace(extname(fileName), '').replace(/[_]+/g, ' ').trim()

export async function ingest(adapter: SourceAdapter, opts: IngestOptions): Promise<IngestResult[]> {
  const store = storePaths(opts.storageDir)
  const index = loadIndex(store)
  const ocr = detectOcr()
  const results: IngestResult[] = []

  const manifestFile = opts.course ? join(opts.contentDir, 'courses', opts.course, 'sources', 'manifest.yaml') : null
  if (opts.course && !existsSync(join(opts.contentDir, 'courses', opts.course, 'course.yaml')))
    throw new Error(`курс "${opts.course}" не найден. Создайте: npm run course:new -- ${opts.course}`)

  for await (const doc of adapter.list()) {
    const ext = extname(doc.fileName).toLowerCase()
    if (!SUPPORTED.has(ext)) {
      results.push({ fileName: doc.fileName, status: 'skipped', message: `формат ${ext || '?'} не поддерживается` })
      continue
    }
    const bytes = await doc.read()
    const id = sha256(bytes)
    const known = index[id]

    let x: Extracted
    let status: IngestResult['status']
    if (known && !opts.force) {
      // SHA256-дубликат: файл уже есть (возможно, под другим именем)
      if (!known.fileNames.includes(doc.fileName)) known.fileNames.push(doc.fileName)
      const saved = loadExtracted(store, id)
      if (!saved) throw new Error(`нет storage/extracted для ${id} — запустите с --force`)
      x = saved
      status = 'duplicate'
    } else {
      saveOriginal(store, id, doc.fileName, doc.location, bytes)
      x = await extract(doc.fileName, bytes, ocr)
      saveExtracted(store, { ...x, id, fileName: doc.fileName, extractedAt: new Date().toISOString() })
      status = known ? 'reextracted' : 'added'
    }

    const c = classify(doc.fileName, x.parts.slice(0, 2).map((p) => p.text).join('\n'), x.mime)
    const kind = opts.kind ?? c.kind
    const entry = index[id] ?? {
      id,
      fileNames: [doc.fileName],
      courses: [],
      bytes: bytes.length,
      mime: x.mime,
      locator: x.locator,
      parts: x.parts.length,
      needsOcr: x.needsOcr,
      addedAt: new Date().toISOString(),
      origin: adapter.name,
    }
    Object.assign(entry, { parts: x.parts.length, needsOcr: x.needsOcr, locator: x.locator, error: x.error })
    if (opts.course && !entry.courses.includes(opts.course)) entry.courses.push(opts.course)
    index[id] = entry

    if (manifestFile && !x.error) {
      upsertManifest(
        manifestFile,
        {
          id,
          title: titleFrom(doc.fileName, x.meta.title),
          fileName: doc.fileName,
          mime: x.mime,
          bytes: bytes.length,
          parts: x.parts.length,
          locator: x.locator,
          kind,
          kindConfidence: opts.kind ? 1 : Number(c.confidence.toFixed(2)),
          kindConfirmed: Boolean(opts.kind),
          extraction: extractionStatus(x),
          partsNeedingOcr: x.needsOcr,
          origin: adapter.name,
          addedAt: entry.addedAt,
          publishable: false,
          permissionNote: '',
          notes: '',
        },
        opts.force,
      )
    }

    results.push({
      fileName: doc.fileName,
      id,
      status: x.error ? 'failed' : status,
      kind,
      confidence: opts.kind ? 1 : c.confidence,
      parts: x.parts.length,
      needsOcr: x.needsOcr,
      message: x.error,
    })
  }

  saveIndex(store, index)
  return results
}
