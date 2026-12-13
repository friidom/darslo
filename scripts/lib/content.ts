import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import YAML from 'yaml'
import type { ZodType } from 'zod'
import {
  CourseFile,
  ExamBlueprint,
  GlossaryFile,
  QuestionFile,
  SourceManifest,
  TopicMeta,
  sectionPool,
  stepsProblems,
  type CompiledCourse,
  type CompiledTopic,
  type ContentBundle,
  type GlossaryEntry,
  type Question,
  type Review,
  type SourceDoc,
  type SourceRef,
} from '@darslo/shared'

export type Issue = { level: 'error' | 'warn'; file: string; msg: string }
/** Опубликованные ID: ключ "topic:<course>/<id>" → дата первой публикации. */
export type IdLock = { version: 1; ids: Record<string, string> }
export type BuildOptions = { contentDir: string; prod: boolean; includeDemo: boolean; lock: IdLock }

type LoadedTopic = TopicMeta & { body: string; file: string }
type LoadedQuestion = Question & { file: string }
type Loaded = {
  dir: string
  courseFile: string
  course: CourseFile
  topics: LoadedTopic[]
  questions: LoadedQuestion[]
  glossary: GlossaryEntry[]
  sources: SourceDoc[]
  blueprint: ExamBlueprint | null
}

const skip = (name: string) => name.startsWith('_') || name.startsWith('.') || name === 'README.md'
const listFiles = (dir: string, ext: string) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((n) => n.endsWith(ext) && !skip(n))
        .sort()
    : []

export function courseDirs(contentDir: string, includeDemo: boolean): string[] {
  const roots = [join(contentDir, 'courses'), ...(includeDemo ? [join(contentDir, '_demo')] : [])]
  return roots
    .filter((r) => existsSync(r))
    .flatMap((r) =>
      readdirSync(r)
        .filter((n) => !skip(n) && statSync(join(r, n)).isDirectory())
        .map((n) => join(r, n)),
    )
}

export function splitFrontmatter(text: string): { meta: unknown; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text)
  if (!m) throw new Error('нет frontmatter: файл должен начинаться с блока --- … ---')
  return { meta: YAML.parse(m[1] ?? ''), body: (m[2] ?? '').trim() + '\n' }
}

const maxPage = (pages: string) =>
  Math.max(...pages.split(',').flatMap((p) => p.split('-').map(Number)))
const short = (id: string) => id.slice(0, 19) + '…'

/** Стабильный 32-битный хэш строки (FNV-1a) и генератор mulberry32: порядок вариантов зависит только от id. */
function hash32(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return h >>> 0
}
function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Объяснение ссылается на буквы вариантов («Option c», «(b)», «c and d are…»): после перемешивания
 * эти ссылки стали бы неверными, поэтому такие вопросы не перемешиваем.
 */
export function explainsByLetter(explanation: string): boolean {
  return (
    /\b(option|choice|answer)s?\b/i.test(explanation) ||
    /\([a-d]\)/.test(explanation) ||
    /(^|[\s,;])[a-d](\s+(is|are|and|or|describes|contradicts|swaps|weighs)\b|,)/.test(explanation)
  )
}

/**
 * У вариантов есть естественный порядок — True/False, Yes/No или числа по возрастанию («1,040» < «28,000»):
 * перемешанные они только мешают, а место правильного ответа и так не постоянное.
 */
export function naturalOrder(texts: string[]): boolean {
  const s = texts.join('|')
  if (s === 'True|False' || s === 'Yes|No') return true
  const nums = texts.map((t) => (/^\d[\d,]*(\.\d+)?$/.test(t) ? Number(t.replace(/,/g, '')) : NaN))
  return nums.length > 1 && nums.every((n, i) => !Number.isNaN(n) && (i === 0 || n > nums[i - 1]!))
}

/**
 * Перемешивает варианты single/multi детерминированно по id вопроса.
 * Без этого правильный ответ стоял первым примерно в 60% вопросов. Подписи (a, b, c…) идут по порядку, ответ пересчитывается.
 */
export function shuffleOptions<T extends Question>(q: T): T {
  if (q.type !== 'single' && q.type !== 'multi') return q
  if (explainsByLetter(q.explanation) || naturalOrder(q.options.map((o) => o.text))) return q
  const rnd = mulberry32(hash32(q.id))
  const labels = q.options.map((o) => o.id)
  const order = [...q.options]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[order[i], order[j]] = [order[j]!, order[i]!]
  }
  const newId = new Map(order.map((o, k) => [o.id, labels[k]!] as const))
  const options = order.map((o, k) => ({ ...o, id: labels[k]! }))
  const answer = q.type === 'single' ? newId.get(q.answer)! : q.answer.map((a) => newId.get(a)!)
  return { ...q, options, answer } as T
}

export function buildContent(opts: BuildOptions) {
  const issues: Issue[] = []
  const rel = (f: string) => relative(opts.contentDir, f) || f
  const err = (file: string, msg: string) => issues.push({ level: 'error', file: rel(file), msg })
  const warn = (file: string, msg: string) => issues.push({ level: 'warn', file: rel(file), msg })

  function parse<T>(schema: ZodType<T>, data: unknown, file: string): T | null {
    const r = schema.safeParse(data)
    if (r.success) return r.data
    for (const i of r.error.issues) err(file, `${i.path.join('.') || '(корень)'}: ${i.message}`)
    return null
  }
  function readYaml(file: string, fallback?: unknown): unknown {
    if (!existsSync(file)) {
      if (fallback === undefined) err(file, 'файл не найден')
      return fallback
    }
    try {
      return YAML.parse(readFileSync(file, 'utf8')) ?? fallback
    } catch (e) {
      err(file, `YAML: ${(e as Error).message.split('\n')[0]}`)
      return undefined
    }
  }

  /* ---------- 1. Загрузка ---------- */
  const loaded: Loaded[] = []
  for (const dir of courseDirs(opts.contentDir, opts.includeDemo)) {
    const courseFile = join(dir, 'course.yaml')
    const course = parse(CourseFile, readYaml(courseFile), courseFile)
    if (!course) continue
    if (course.id !== basename(dir))
      err(courseFile, `id "${course.id}" должен совпадать с папкой "${basename(dir)}"`)

    const manifestFile = join(dir, 'sources', 'manifest.yaml')
    const manifest = parse(SourceManifest, readYaml(manifestFile, { sources: [] }), manifestFile)
    const glossaryFile = join(dir, 'glossary.yaml')
    const glossary = parse(GlossaryFile, readYaml(glossaryFile, []), glossaryFile) ?? []
    const bpFile = join(dir, 'exam-blueprint.yaml')
    const blueprint = existsSync(bpFile) ? parse(ExamBlueprint, readYaml(bpFile), bpFile) : null

    const topics: LoadedTopic[] = []
    for (const name of listFiles(join(dir, 'topics'), '.md')) {
      const file = join(dir, 'topics', name)
      try {
        const { meta, body } = splitFrontmatter(readFileSync(file, 'utf8'))
        const t = parse(TopicMeta, meta, file)
        if (!t) continue
        if (t.id !== basename(name, '.md'))
          err(file, `id "${t.id}" должен совпадать с именем файла`)
        topics.push({ ...t, body, file })
      } catch (e) {
        err(file, (e as Error).message)
      }
    }

    const questions: LoadedQuestion[] = []
    for (const name of listFiles(join(dir, 'questions'), '.yaml')) {
      const file = join(dir, 'questions', name)
      for (const q of parse(QuestionFile, readYaml(file, []), file) ?? [])
        questions.push({ ...q, file })
    }

    loaded.push({
      dir,
      courseFile,
      course,
      topics,
      questions,
      glossary,
      sources: manifest?.sources ?? [],
      blueprint,
    })
  }

  /* ---------- 2. Проверки ---------- */
  const seenCourses = new Set<string>()
  for (const l of loaded) {
    const { course, courseFile } = l
    const demo = course.demo
    if (seenCourses.has(course.id)) err(courseFile, `курс "${course.id}" объявлен дважды`)
    seenCourses.add(course.id)

    const dupes = (ids: string[], file: string, what: string) => {
      const seen = new Set<string>()
      for (const id of ids) {
        if (seen.has(id)) err(file, `${what} "${id}" повторяется`)
        seen.add(id)
      }
    }
    dupes(
      l.topics.map((t) => t.id),
      courseFile,
      'тема',
    )
    dupes(
      l.questions.map((q) => q.id),
      courseFile,
      'вопрос',
    )
    dupes(
      l.glossary.map((g) => g.slug),
      join(l.dir, 'glossary.yaml'),
      'термин',
    )
    dupes(
      l.sources.map((s) => s.id),
      join(l.dir, 'sources', 'manifest.yaml'),
      'источник',
    )
    dupes(
      course.units.map((u) => u.id),
      courseFile,
      'юнит',
    )

    const topicIds = new Set(l.topics.map((t) => t.id))
    const questionIds = new Set(l.questions.map((q) => q.id))
    const termIds = new Set(l.glossary.map((g) => g.slug))
    const srcById = new Map(l.sources.map((s) => [s.id, s]))
    const unitIds = new Set(course.units.map((u) => u.id))

    if (course.title.startsWith('TODO'))
      (opts.prod ? err : warn)(courseFile, 'title не заполнен (TODO)')
    if (!course.units.length && !demo) warn(courseFile, 'юниты ещё не заданы (units: [])')

    const unitOf = new Map<string, string>()
    for (const u of course.units)
      for (const t of u.topics) {
        if (!topicIds.has(t)) err(courseFile, `юнит "${u.id}": тема "${t}" не найдена в topics/`)
        else if (unitOf.has(t)) err(courseFile, `тема "${t}" входит в несколько юнитов`)
        else unitOf.set(t, u.id)
      }
    for (const t of l.topics)
      if (!unitOf.has(t.id)) warn(t.file, 'тема не входит ни в один юнит course.yaml')

    const checkRefs = (refs: SourceRef[], file: string, where: string) => {
      for (const r of refs) {
        const s = srcById.get(r.sourceId)
        if (!s)
          err(file, `${where}: источник ${short(r.sourceId)} не найден в sources/manifest.yaml`)
        else if (r.pages && maxPage(r.pages) > s.parts)
          err(
            file,
            `${where}: страница ${maxPage(r.pages)} больше, чем есть в «${s.title}» (${s.parts})`,
          )
      }
    }
    const checkReview = (
      item: { review: Review; sources: SourceRef[] },
      file: string,
      where: string,
    ) => {
      if (item.review.status === 'approved' && !item.review.reviewer)
        err(file, `${where}: approved без reviewer — одобрять может только человек`)
      if (!demo && !item.sources.length)
        (item.review.status === 'approved' ? err : warn)(
          file,
          `${where}: нет ссылки на источник (sources)`,
        )
    }

    for (const t of l.topics) {
      checkReview(t, t.file, `тема ${t.id}`)
      checkRefs(t.sources, t.file, `тема ${t.id}`)
      for (const s of t.terms)
        if (!termIds.has(s)) err(t.file, `термин "${s}" не найден в glossary.yaml`)
      for (const m of t.body.matchAll(/\]\(term:([a-z0-9-]+)\)/g))
        if (!termIds.has(m[1]!)) err(t.file, `ссылка на термин "${m[1]}" — нет в glossary.yaml`)
      for (const m of t.body.matchAll(/```question\s+([a-z0-9-]+)/g))
        if (!questionIds.has(m[1]!))
          err(t.file, `чекпоинт "${m[1]}" — нет такого вопроса в questions/`)
      for (const m of t.body.matchAll(/```mermaid-steps[^\n]*\n([\s\S]*?)```/g))
        for (const problem of stepsProblems(m[1]!)) err(t.file, `пошаговая диаграмма: ${problem}`)
    }

    for (const q of l.questions) {
      const where = `вопрос ${q.id}`
      if (!topicIds.has(q.topic)) err(q.file, `${where}: тема "${q.topic}" не найдена`)
      if (q.type === 'single' || q.type === 'multi') {
        const opt = new Set(q.options.map((o) => o.id))
        if (opt.size !== q.options.length) err(q.file, `${where}: id вариантов повторяются`)
        for (const a of q.type === 'single' ? [q.answer] : q.answer)
          if (!opt.has(a)) err(q.file, `${where}: ответ "${a}" не входит в варианты`)
      }
      checkReview(q, q.file, where)
      checkRefs(q.sources, q.file, where)
    }

    const gFile = join(l.dir, 'glossary.yaml')
    for (const g of l.glossary) {
      checkReview(g, gFile, `термин ${g.slug}`)
      checkRefs(g.sources, gFile, `термин ${g.slug}`)
    }

    checkRefs(course.exam.sources, courseFile, 'exam')
    if (!demo && course.exam.dateStatus === 'confirmed' && !course.exam.sources.length)
      err(courseFile, 'exam.dateStatus: confirmed без источника в exam.sources')
    if (!demo && course.exam.date && course.exam.dateStatus === 'unverified')
      warn(courseFile, 'exam.date указана, но не подтверждена (dateStatus: unverified)')

    if (l.blueprint) {
      const bpFile = join(l.dir, 'exam-blueprint.yaml')
      checkRefs(l.blueprint.sources, bpFile, 'blueprint')
      if (!demo && l.blueprint.status === 'confirmed' && !l.blueprint.sources.length)
        err(bpFile, 'blueprint confirmed без источника')
      for (const s of l.blueprint.sections) {
        for (const u of s.units)
          if (!unitIds.has(u)) err(bpFile, `секция "${s.id}": юнит "${u}" не найден`)
        checkRefs(
          s.sourceIds.map((sourceId) => ({ sourceId, pages: '1' })),
          bpFile,
          `секция "${s.id}"`,
        )
        const pool = sectionPool(s, l.questions, course.units).length
        if (pool < s.count)
          warn(bpFile, `секция "${s.id}": в банке ${pool} подходящих вопросов из ${s.count}`)
      }
    }
  }

  /* ---------- 3. ID lock: опубликованные ID нельзя удалять ---------- */
  const present = new Set<string>()
  for (const l of loaded) {
    if (l.course.demo) continue
    const c = l.course.id
    present.add(`course:${c}`)
    for (const t of l.topics) present.add(`topic:${c}/${t.id}`)
    for (const q of l.questions) present.add(`question:${c}/${q.id}`)
    for (const g of l.glossary) present.add(`term:${c}/${g.slug}`)
  }
  for (const key of Object.keys(opts.lock.ids))
    if (!present.has(key))
      err(
        'id-lock.json',
        `опубликованный ID ${key} исчез. Не удаляйте и не переименовывайте — ставьте review.status: retired`,
      )

  /* ---------- 4. Компиляция (prod: только approved и не demo) ---------- */
  const visible = (r: Review) => (opts.prod ? r.status === 'approved' : r.status !== 'retired')
  const courses: CompiledCourse[] = []
  const newLock: IdLock = { version: 1, ids: { ...opts.lock.ids } }
  const today = new Date().toISOString().slice(0, 10)

  for (const l of loaded) {
    const { course } = l
    if (opts.prod && (course.demo || course.status !== 'published')) continue
    const topics = l.topics.filter((t) => visible(t.review))
    const topicSet = new Set(topics.map((t) => t.id))
    const questions = l.questions.filter((q) => visible(q.review) && topicSet.has(q.topic))
    const qSet = new Set(questions.map((q) => q.id))
    const glossary = l.glossary.filter((g) => visible(g.review))
    const gSet = new Set(glossary.map((g) => g.slug))

    if (opts.prod)
      for (const t of topics) {
        for (const m of t.body.matchAll(/```question\s+([a-z0-9-]+)/g))
          if (!qSet.has(m[1]!))
            err(t.file, `prod: чекпоинт "${m[1]}" ссылается на неодобренный вопрос`)
        for (const m of t.body.matchAll(/\]\(term:([a-z0-9-]+)\)/g))
          if (!gSet.has(m[1]!)) err(t.file, `prod: термин "${m[1]}" не одобрен`)
      }

    const units = course.units
      .map((u) => ({ ...u, topics: u.topics.filter((id) => topicSet.has(id)) }))
      // пустой уже в course.yaml юнит — план недели по силлабусу, оставляем; опустевший после фильтра черновиков — убираем
      .filter((u, i) => u.topics.length > 0 || course.units[i]!.topics.length === 0)
    const unitOf = new Map(units.flatMap((u) => u.topics.map((t) => [t, u.id] as const)))
    const order = units.flatMap((u) => u.topics)
    const rank = (id: string) => (order.includes(id) ? order.indexOf(id) : Number.MAX_SAFE_INTEGER)
    const compiledTopics: CompiledTopic[] = [...topics]
      .sort((a, b) => rank(a.id) - rank(b.id))
      .map(({ file: _f, ...t }) => ({ ...t, unitId: unitOf.get(t.id) ?? null }))

    courses.push({
      ...course,
      units,
      topics: compiledTopics,
      questions: questions.map(({ file: _f, ...q }) => shuffleOptions(q as Question)),
      glossary,
      sources: l.sources,
      blueprint: l.blueprint,
    })

    if (opts.prod && !course.demo) {
      const c = course.id
      const keys = [
        `course:${c}`,
        ...topics.map((t) => `topic:${c}/${t.id}`),
        ...questions.map((q) => `question:${c}/${q.id}`),
        ...glossary.map((g) => `term:${c}/${g.slug}`),
      ]
      for (const k of keys) newLock.ids[k] ??= today
    }
  }

  const contentVersion = createHash('sha256')
    .update(JSON.stringify(courses))
    .digest('hex')
    .slice(0, 12)
  const bundle: ContentBundle = {
    contentVersion,
    builtAt: new Date().toISOString(),
    mode: opts.prod ? 'prod' : 'dev',
    courses,
  }
  const stats = {
    courses: courses.length,
    topics: courses.reduce((n, c) => n + c.topics.length, 0),
    questions: courses.reduce((n, c) => n + c.questions.length, 0),
    terms: courses.reduce((n, c) => n + c.glossary.length, 0),
  }
  return { bundle, issues, lock: newLock, stats }
}
