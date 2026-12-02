import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { strFromU8, unzipSync } from 'fflate'

export type Locator = 'page' | 'slide' | 'section' | 'file' | 'image'

/** Одна единица ссылки: страница PDF, слайд, раздел DOCX, файл, изображение. Нумерация с 1. */
export type Part = { n: number; text: string; method: 'text' | 'ocr' | 'none'; label?: string }

export type Extracted = {
  mime: string
  locator: Locator
  parts: Part[]
  /** Номера частей без текста: скан или картинка, нужен OCR. */
  needsOcr: number[]
  error?: string
  meta: { title?: string }
}

const MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.tif': 'image/tiff',
  '.tiff': 'image/tiff',
  '.bmp': 'image/bmp',
  '.doc': 'application/msword',
  '.ppt': 'application/vnd.ms-powerpoint',
}
const IMAGES = new Set(['.png', '.jpg', '.jpeg', '.webp', '.tif', '.tiff', '.bmp'])
export const SUPPORTED = new Set(Object.keys(MIME))

/** Меньше этого числа непробельных символов — считаем, что текстового слоя нет. */
const MIN_CHARS = 15

const clean = (s: string) =>
  s
    .replace(/\u0000/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
const hasText = (s: string) => s.replace(/\s/g, '').length >= MIN_CHARS

export async function extract(fileName: string, bytes: Buffer, ocr = detectOcr()): Promise<Extracted> {
  const ext = extname(fileName).toLowerCase()
  const mime = MIME[ext] ?? 'application/octet-stream'
  try {
    let r: Omit<Extracted, 'needsOcr' | 'mime'>
    if (ext === '.pdf') r = await extractPdf(bytes, ocr)
    else if (ext === '.docx') r = extractDocx(bytes)
    else if (ext === '.pptx') r = extractPptx(bytes)
    else if (ext === '.txt' || ext === '.md') r = { locator: 'file', parts: [textPart(1, decodeText(bytes))], meta: {} }
    else if (IMAGES.has(ext)) r = { locator: 'image', parts: [ocrImage(bytes, ext, ocr)], meta: {} }
    else
      return {
        mime,
        locator: 'file',
        parts: [],
        needsOcr: [],
        meta: {},
        error: `формат ${ext || '(без расширения)'} не поддерживается — сохраните как PDF, DOCX или PPTX`,
      }
    return { ...r, mime, needsOcr: r.parts.filter((p) => p.method === 'none').map((p) => p.n) }
  } catch (e) {
    return { mime, locator: 'file', parts: [], needsOcr: [], meta: {}, error: (e as Error).message }
  }
}

function textPart(n: number, raw: string, label?: string): Part {
  const text = clean(raw)
  return { n, text, method: hasText(text) ? 'text' : 'none', ...(label ? { label } : {}) }
}

function decodeText(bytes: Buffer) {
  const s = bytes.toString('utf8')
  return s.charCodeAt(0) === 0xfeff ? s.slice(1) : s
}

/* ---------------- PDF: текстовый слой постранично, OCR для страниц без текста ---------------- */

async function extractPdf(bytes: Buffer, ocr: Ocr): Promise<Omit<Extracted, 'needsOcr' | 'mime'>> {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const task = getDocument({ data: new Uint8Array(bytes), verbosity: 0 })
  const doc = await task.promise
  const parts: Part[] = []
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n)
    const content = await page.getTextContent()
    const raw = content.items
      .map((i) => ('str' in i ? i.str + (i.hasEOL ? '\n' : ' ') : ''))
      .join('')
    const part = textPart(n, raw)
    if (part.method === 'none' && ocr.pdf) {
      const text = ocrPdfPage(bytes, n, ocr)
      if (hasText(text)) Object.assign(part, { text: clean(text), method: 'ocr' })
    }
    parts.push(part)
    page.cleanup()
  }
  const info = (await doc.getMetadata().catch(() => null))?.info as { Title?: string } | undefined
  await task.destroy()
  return { locator: 'page', parts, meta: { title: info?.Title?.trim() || undefined } }
}

/* ---------------- DOCX: разделы по заголовкам ---------------- */

const xmlText = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/g, '&')

function paragraphs(xml: string, p: string, t: string): string[] {
  return [...xml.matchAll(new RegExp(`<${p}[ >][\\s\\S]*?</${p}>`, 'g'))].map((m) =>
    xmlText(
      [...m[0].matchAll(new RegExp(`<${t}(?: [^>]*)?>([^<]*)</${t}>|<w:tab/>|<w:br/>`, 'g'))]
        .map((x) => (x[0] === '<w:tab/>' ? '\t' : x[0] === '<w:br/>' ? '\n' : (x[1] ?? '')))
        .join(''),
    ),
  )
}

function extractDocx(bytes: Buffer): Omit<Extracted, 'needsOcr' | 'mime'> {
  const files = unzipSync(new Uint8Array(bytes), { filter: (f) => f.name === 'word/document.xml' })
  const xml = files['word/document.xml']
  if (!xml) throw new Error('DOCX без word/document.xml')
  const body = strFromU8(xml)
  const paras = [...body.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map((m) => ({
    heading: /<w:pStyle w:val="(Heading|Title|Заголовок)[^"]*"/i.test(m[0]),
    text: paragraphs(m[0], 'w:p', 'w:t')[0] ?? '',
  }))
  const sections: { label?: string; lines: string[] }[] = [{ lines: [] }]
  for (const p of paras) {
    if (p.heading && p.text.trim() && sections.at(-1)!.lines.length) sections.push({ label: p.text.trim(), lines: [] })
    else if (p.heading && p.text.trim()) sections.at(-1)!.label ??= p.text.trim()
    sections.at(-1)!.lines.push(p.text)
  }
  return {
    locator: 'section',
    parts: sections.map((s, i) => textPart(i + 1, s.lines.join('\n'), s.label)),
    meta: {},
  }
}

/* ---------------- PPTX: слайд за слайдом ---------------- */

function extractPptx(bytes: Buffer): Omit<Extracted, 'needsOcr' | 'mime'> {
  const files = unzipSync(new Uint8Array(bytes), { filter: (f) => /^ppt\/slides\/slide\d+\.xml$/.test(f.name) })
  const slides = Object.entries(files)
    .map(([name, data]) => ({ n: Number(/slide(\d+)\.xml$/.exec(name)![1]), xml: strFromU8(data) }))
    .sort((a, b) => a.n - b.n)
  return {
    locator: 'slide',
    parts: slides.map((s) => textPart(s.n, paragraphs(s.xml, 'a:p', 'a:t').join('\n'))),
    meta: {},
  }
}

/* ---------------- OCR (необязательно): tesseract + pdftoppm, если установлены ---------------- */

export type Ocr = { image: boolean; pdf: boolean; langs: string }

/** brew install tesseract tesseract-lang poppler — включает OCR. Без них страницы помечаются needs-ocr. */
export function detectOcr(): Ocr {
  const has = (cmd: string, arg: string) => spawnSync(cmd, [arg], { encoding: 'utf8' }).status === 0
  if (!has('tesseract', '--version')) return { image: false, pdf: false, langs: '' }
  const listed = spawnSync('tesseract', ['--list-langs'], { encoding: 'utf8' }).stdout ?? ''
  const langs = ['rus', 'uzb', 'uzb_cyrl', 'eng'].filter((l) => listed.split(/\s+/).includes(l))
  return { image: true, pdf: has('pdftoppm', '-v'), langs: (langs.length ? langs : ['eng']).join('+') }
}

function tesseract(imagePath: string, ocr: Ocr): string {
  const r = spawnSync('tesseract', [imagePath, 'stdout', '-l', ocr.langs], { encoding: 'utf8', maxBuffer: 64 << 20 })
  return r.status === 0 ? r.stdout : ''
}

function ocrImage(bytes: Buffer, ext: string, ocr: Ocr): Part {
  if (!ocr.image) return { n: 1, text: '', method: 'none' }
  const dir = mkdtempSync(join(tmpdir(), 'darslo-ocr-'))
  try {
    const file = join(dir, `img${ext}`)
    writeFileSync(file, bytes)
    const text = clean(tesseract(file, ocr))
    return { n: 1, text, method: hasText(text) ? 'ocr' : 'none' }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

function ocrPdfPage(bytes: Buffer, n: number, ocr: Ocr): string {
  const dir = mkdtempSync(join(tmpdir(), 'darslo-ocr-'))
  try {
    const pdf = join(dir, 'in.pdf')
    writeFileSync(pdf, bytes)
    const r = spawnSync('pdftoppm', ['-f', String(n), '-l', String(n), '-r', '200', '-png', '-singlefile', pdf, join(dir, 'p')])
    if (r.status !== 0) return ''
    return tesseract(join(dir, 'p.png'), ocr)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

/** Для тестов: прочитать файл и извлечь. */
export const extractFile = (path: string) => extract(path, readFileSync(path))
