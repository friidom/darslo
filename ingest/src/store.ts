import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import YAML from 'yaml'
import { SourceDoc, type SourceDoc as SourceDocT } from '@darslo/shared'
import type { Extracted } from './extract.ts'

/**
 * storage/ (не в Git):
 *   originals/<sha256><ext>     — неизменённые оригиналы
 *   extracted/<sha256>.json     — текст по страницам/слайдам с номерами
 *   index.json                  — реестр: sha256 → имена файлов, курсы, статус
 *   exports/<course>.md         — весь текст курса одним файлом для анализа
 */
export type StorePaths = { root: string; originals: string; extracted: string; exports: string; index: string }

export function storePaths(root: string): StorePaths {
  const p = {
    root,
    originals: join(root, 'originals'),
    extracted: join(root, 'extracted'),
    exports: join(root, 'exports'),
    index: join(root, 'index.json'),
  }
  for (const d of [p.originals, p.extracted, p.exports]) mkdirSync(d, { recursive: true })
  return p
}

export type IndexEntry = {
  id: string
  fileNames: string[]
  courses: string[]
  bytes: number
  mime: string
  locator: Extracted['locator']
  parts: number
  needsOcr: number[]
  error?: string
  addedAt: string
  origin: string
}
export type Index = Record<string, IndexEntry>

export const sha256 = (bytes: Buffer) => 'sha256:' + createHash('sha256').update(bytes).digest('hex')
const hex = (id: string) => id.slice('sha256:'.length)

export const loadIndex = (p: StorePaths): Index =>
  existsSync(p.index) ? JSON.parse(readFileSync(p.index, 'utf8')) : {}
export const saveIndex = (p: StorePaths, index: Index) =>
  writeFileSync(p.index, JSON.stringify(index, null, 2) + '\n')

export function saveOriginal(p: StorePaths, id: string, fileName: string, location: string | undefined, bytes: Buffer) {
  const dest = join(p.originals, hex(id) + extname(fileName).toLowerCase())
  if (existsSync(dest)) return
  if (location) copyFileSync(location, dest)
  else writeFileSync(dest, bytes)
}

export type ExtractedFile = Extracted & { id: string; fileName: string; extractedAt: string }

export const saveExtracted = (p: StorePaths, data: ExtractedFile) =>
  writeFileSync(join(p.extracted, hex(data.id) + '.json'), JSON.stringify(data, null, 1))

export function loadExtracted(p: StorePaths, id: string): ExtractedFile | null {
  const f = join(p.extracted, hex(id) + '.json')
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null
}

export function findId(index: Index, prefix: string): string | null {
  const q = prefix.startsWith('sha256:') ? prefix : 'sha256:' + prefix
  const hits = Object.keys(index).filter((id) => id.startsWith(q))
  return hits.length === 1 ? hits[0]! : null
}

/** Добавляет (или обновляет) запись в content/courses/<course>/sources/manifest.yaml, сохраняя комментарии. */
export function upsertManifest(manifestFile: string, entry: SourceDocT, update = false): 'added' | 'updated' | 'exists' {
  SourceDoc.parse(entry)
  const doc = existsSync(manifestFile)
    ? YAML.parseDocument(readFileSync(manifestFile, 'utf8'))
    : new YAML.Document({ sources: [] })
  let seq = doc.get('sources')
  if (!YAML.isSeq(seq)) {
    doc.set('sources', doc.createNode([]))
    seq = doc.get('sources')
  }
  if (!YAML.isSeq(seq)) throw new Error('manifest: поле sources должно быть списком')
  seq.flow = false
  const i = seq.items.findIndex((it) => YAML.isMap(it) && it.get('id') === entry.id)
  if (i >= 0 && !update) return 'exists'
  if (i >= 0) {
    const old = seq.items[i]
    // ручные правки человека (title, kind, publishable…) не трогаем — обновляем только извлечение
    if (YAML.isMap(old))
      for (const k of ['parts', 'locator', 'extraction', 'partsNeedingOcr'] as const) old.set(k, entry[k])
  } else seq.add(doc.createNode(entry))
  mkdirSync(join(manifestFile, '..'), { recursive: true })
  writeFileSync(manifestFile, doc.toString({ lineWidth: 0 }))
  return i >= 0 ? 'updated' : 'added'
}
