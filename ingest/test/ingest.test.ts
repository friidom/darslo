import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import YAML from 'yaml'
import { SourceManifest } from '@darslo/shared'
import { classify } from '../src/classify.ts'
import { extract } from '../src/extract.ts'
import { ingest, LocalFolderAdapter } from '../src/pipeline.ts'
import { makeSampleDocx, makeSamplePdf, makeSamplePptx } from './fixtures.ts'

const noOcr = { image: false, pdf: false, langs: '' }
const repoContent = join(import.meta.dirname, '..', '..', 'content')

test('PDF: текст постранично, страница-картинка помечена needs OCR', async () => {
  const x = await extract('sample.pdf', makeSamplePdf(), noOcr)
  assert.equal(x.error, undefined)
  assert.equal(x.locator, 'page')
  assert.equal(x.parts.length, 2)
  assert.match(x.parts[0]!.text, /DARSLO SAMPLE DOCUMENT/)
  assert.equal(x.parts[0]!.method, 'text')
  assert.deepEqual(x.needsOcr, [2])
})

test('DOCX: разделы по заголовкам', async () => {
  const x = await extract('notes.docx', makeSampleDocx(), noOcr)
  assert.equal(x.locator, 'section')
  assert.equal(x.parts.length, 2)
  assert.equal(x.parts[0]!.label, 'Intro')
  assert.match(x.parts[0]!.text, /paragraph one & more/)
})

test('PPTX: слайды по порядку, пустой слайд требует OCR', async () => {
  const x = await extract('deck.pptx', makeSamplePptx(), noOcr)
  assert.equal(x.locator, 'slide')
  assert.match(x.parts[0]!.text, /Sample slide title/)
  assert.deepEqual(x.needsOcr, [2])
})

test('классификация по имени файла', () => {
  assert.equal(classify('Course_Syllabus_2026.pdf', '', 'application/pdf').kind, 'syllabus')
  assert.equal(classify('Lecture_03.pdf', '', 'application/pdf').kind, 'lecture')
  assert.equal(classify('Лабораторная работа 2.docx', '', '').kind, 'lab')
  assert.equal(classify('random.pptx', '', 'application/vnd.openxmlformats-officedocument.presentationml.presentation').kind, 'slides')
})

test('pipeline: оригинал отдельно, manifest обновлён, SHA256-дубликат распознан', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'darslo-ingest-'))
  const storageDir = join(tmp, 'storage')
  const contentDir = join(tmp, 'content')
  const course = join(contentDir, 'courses', 'test-course')
  cpSync(join(repoContent, '_template'), course, { recursive: true })
  const inbox = join(tmp, 'inbox')
  mkdirSync(inbox)
  writeFileSync(join(inbox, 'Lecture 1.pdf'), makeSamplePdf())
  writeFileSync(join(inbox, 'copy-of-lecture.pdf'), makeSamplePdf())

  const results = await ingest(new LocalFolderAdapter([inbox]), { storageDir, contentDir, course: 'test-course' })
  assert.deepEqual(results.map((r) => r.status).sort(), ['added', 'duplicate'])

  const manifest = SourceManifest.parse(YAML.parse(readFileSync(join(course, 'sources', 'manifest.yaml'), 'utf8')))
  assert.equal(manifest.sources.length, 1)
  const src = manifest.sources[0]!
  assert.equal(src.parts, 2)
  assert.equal(src.extraction, 'partial-ocr')
  assert.deepEqual(src.partsNeedingOcr, [2])
  assert.equal(src.publishable, false)
  assert.equal(src.kindConfirmed, false)

  const extracted = JSON.parse(readFileSync(join(storageDir, 'extracted', src.id.slice(7) + '.json'), 'utf8'))
  assert.match(extracted.parts[0].text, /DARSLO SAMPLE/)
  readFileSync(join(storageDir, 'originals', src.id.slice(7) + '.pdf'))
})
