import { z } from 'zod'

/**
 * Схемы контента Darslo. Источник правды для content:build, server, ingest и web.
 * ID (курса, юнита, темы, вопроса, термина) неизменяемы после публикации — см. content/id-lock.json.
 */

export const Slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'ID: латиница в нижнем регистре, цифры и дефисы (kebab-case)')

export const Lang = z.enum(['ru', 'uz', 'en'])

/** draft → in_review → approved. retired = снято с публикации, ID остаётся занятым. */
export const ReviewStatus = z.enum(['draft', 'in_review', 'approved', 'retired'])

export const Review = z
  .object({
    status: ReviewStatus.default('draft'),
    reviewer: z.string().nullable().default(null),
    reviewedAt: z.string().nullable().default(null),
  })
  .prefault({})

/** Кто написал текст: человек или AI с последующим ревью. */
export const Origin = z.enum(['human', 'ai-assisted'])

export const SourceId = z
  .string()
  .regex(/^sha256:[a-f0-9]{64}$/, 'sourceId: "sha256:<64 hex>" из sources/manifest.yaml')

/** Ссылка на оригинальный документ: страницы PDF, слайды PPTX или разделы DOCX. */
export const SourceRef = z.object({
  sourceId: SourceId,
  pages: z
    .string()
    .regex(/^\d+(-\d+)?(\s*,\s*\d+(-\d+)?)*$/, 'pages: "3", "3-5" или "3, 7-9"')
    .optional(),
  note: z.string().optional(),
})

/** Насколько тема/дата/формат подтверждены источником. */
export const ExamStatus = z.enum(['confirmed', 'likely', 'unverified'])

export const ExamFormat = z.enum(['test', 'written', 'oral', 'practical', 'project', 'other'])

export const CourseFile = z.object({
  id: Slug,
  title: z.string().min(1),
  shortTitle: z.string().max(32).optional(),
  description: z.string().default(''),
  /** Язык экзамена (D4): контент пишется на нём. */
  language: Lang,
  demo: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
  instructors: z.array(z.string()).default([]),
  exam: z
    .object({
      /** null = дата неизвестна. Никогда не придумывать. */
      date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .nullable()
        .default(null),
      dateStatus: ExamStatus.default('unverified'),
      formats: z.array(ExamFormat).default([]),
      durationMinutes: z.number().int().positive().nullable().default(null),
      notes: z.string().default(''),
      sources: z.array(SourceRef).default([]),
    })
    .prefault({}),
  units: z
    .array(z.object({ id: Slug, title: z.string().min(1), topics: z.array(Slug).default([]) }))
    .default([]),
})

/** Внешний материал для самостоятельных занятий (видео, статья, курс). Не источник урока — источник в `sources`. */
export const Resource = z.object({
  title: z.string().min(1),
  url: z.url({ protocol: /^https$/, error: 'нужна https-ссылка' }),
  kind: z.enum(['video', 'article', 'course', 'interactive']).default('article'),
  author: z.string().optional(),
})

export const TopicMeta = z.object({
  id: Slug,
  title: z.string().min(1),
  examStatus: ExamStatus.default('unverified'),
  estMinutes: z.number().int().positive().optional(),
  /** Короткий конспект урока на языках интерфейса (урок — на языке экзамена). */
  summary: z.object({ en: z.string().min(1), ru: z.string().min(1), uz: z.string().min(1) }).partial().optional(),
  terms: z.array(Slug).default([]),
  origin: Origin.default('human'),
  review: Review,
  sources: z.array(SourceRef).default([]),
  resources: z.array(Resource).max(8).default([]),
})

const OptionId = z.string().regex(/^[a-z0-9]+$/, 'option id: a, b, c… или 1, 2, 3…')
const QuestionOption = z.object({ id: OptionId, text: z.string().min(1) })

const questionBase = {
  id: Slug,
  topic: Slug,
  prompt: z.string().min(1),
  explanation: z.string().default(''),
  difficulty: z.number().int().min(1).max(3).default(2),
  origin: Origin.default('human'),
  review: Review,
  sources: z.array(SourceRef).default([]),
}

export const QuestionType = z.enum(['single', 'multi', 'fill', 'open', 'tf'])

export const Question = z.discriminatedUnion('type', [
  z.object({
    ...questionBase,
    type: z.literal('single'),
    options: z.array(QuestionOption).min(2),
    answer: OptionId,
  }),
  z.object({
    ...questionBase,
    /** Верно / неверно. В API отдаётся как single с вариантами true / false. */
    type: z.literal('tf'),
    answer: z.boolean(),
  }),
  z.object({
    ...questionBase,
    type: z.literal('multi'),
    options: z.array(QuestionOption).min(2),
    answer: z.array(OptionId).min(1),
  }),
  z.object({
    ...questionBase,
    type: z.literal('fill'),
    /** Допустимые ответы. Сравнение без регистра и лишних пробелов; числа — с tolerance. */
    answer: z.array(z.string().min(1)).min(1),
    tolerance: z.number().nonnegative().optional(),
  }),
  z.object({
    ...questionBase,
    type: z.literal('open'),
    /** Критерии самопроверки (0 / 0.5 / 1). */
    rubric: z.array(z.string().min(1)).min(1),
    sampleAnswer: z.string().default(''),
  }),
])

export const QuestionFile = z.array(Question)

export const GlossaryEntry = z.object({
  slug: Slug,
  term: z.string().min(1),
  definition: z.string().min(1),
  translations: z
    .object({ ru: z.string(), uz: z.string(), en: z.string() })
    .partial()
    .default({}),
  origin: Origin.default('human'),
  review: Review,
  sources: z.array(SourceRef).default([]),
})

export const GlossaryFile = z.array(GlossaryEntry)

export const DocKind = z.enum([
  'syllabus',
  'exam-requirements',
  'lecture',
  'slides',
  'lab',
  'assignment',
  'past-exam',
  'textbook',
  'notes',
  'other',
])

/** Единица ссылки: страница PDF, слайд PPTX, раздел DOCX, файл TXT, изображение. */
export const Locator = z.enum(['page', 'slide', 'section', 'file', 'image'])

export const Extraction = z.enum(['text', 'partial-ocr', 'ocr', 'needs-ocr', 'failed'])

/** Метаданные оригинального документа. Сам файл и извлечённый текст живут в storage/, не в Git. */
export const SourceDoc = z.object({
  id: SourceId,
  title: z.string().min(1),
  fileName: z.string().min(1),
  mime: z.string().min(1),
  bytes: z.number().int().nonnegative(),
  parts: z.number().int().nonnegative(),
  locator: Locator,
  kind: DocKind,
  kindConfidence: z.number().min(0).max(1).optional(),
  /** true — тип документа подтвердил человек; false — предложен классификатором. */
  kindConfirmed: z.boolean().default(false),
  extraction: Extraction,
  partsNeedingOcr: z.array(z.number().int().positive()).default([]),
  origin: z.string().default('local-inbox'),
  addedAt: z.string(),
  /** D6: оригинал можно раздавать студентам только с разрешением. */
  publishable: z.boolean().default(false),
  permissionNote: z.string().default(''),
  notes: z.string().default(''),
})

export const SourceManifest = z.object({
  sources: z.array(SourceDoc).default([]),
})

export const ExamBlueprint = z.object({
  status: ExamStatus.default('unverified'),
  durationMinutes: z.number().int().positive().nullable().default(null),
  sections: z
    .array(
      z.object({
        id: Slug,
        title: z.string().min(1),
        types: z.array(QuestionType).min(1),
        count: z.number().int().positive(),
        points: z.number().nonnegative().optional(),
        /** Пусто = все юниты. */
        units: z.array(Slug).default([]),
        /** Пусто = все источники. Иначе годится вопрос, у которого ВСЕ источники входят в этот список. */
        sourceIds: z.array(SourceId).default([]),
      }),
    )
    .default([]),
  notes: z.string().default(''),
  sources: z.array(SourceRef).default([]),
})

export type Slug = z.infer<typeof Slug>
export type Lang = z.infer<typeof Lang>
export type Review = z.infer<typeof Review>
export type ReviewStatus = z.infer<typeof ReviewStatus>
export type SourceRef = z.infer<typeof SourceRef>
export type Resource = z.infer<typeof Resource>
export type ExamStatus = z.infer<typeof ExamStatus>
export type CourseFile = z.infer<typeof CourseFile>
export type TopicMeta = z.infer<typeof TopicMeta>
export type Question = z.infer<typeof Question>
export type QuestionType = z.infer<typeof QuestionType>
export type GlossaryEntry = z.infer<typeof GlossaryEntry>
export type DocKind = z.infer<typeof DocKind>
export type SourceDoc = z.infer<typeof SourceDoc>
export type SourceManifest = z.infer<typeof SourceManifest>
export type ExamBlueprint = z.infer<typeof ExamBlueprint>

/* ---------- Скомпилированный bundle (выход content:build, вход server) ---------- */

export type CompiledTopic = TopicMeta & { unitId: string | null; body: string }

export type CompiledCourse = CourseFile & {
  topics: CompiledTopic[]
  questions: Question[]
  glossary: GlossaryEntry[]
  sources: SourceDoc[]
  blueprint: ExamBlueprint | null
}

export type ContentBundle = {
  /** sha256 содержимого (12 символов). Сохраняется в Attempt.contentVersion. */
  contentVersion: string
  builtAt: string
  mode: 'dev' | 'prod'
  courses: CompiledCourse[]
}

/* ---------- Публичные DTO API (вопросы без ответов) ---------- */

export type PublicQuestion =
  | { id: string; topic: string; type: 'single' | 'multi' | 'tf'; prompt: string; options: { id: string; text: string }[] }
  | { id: string; topic: string; type: 'fill'; prompt: string }
  | { id: string; topic: string; type: 'open'; prompt: string; rubric: string[] }

const TF_OPTIONS = [
  { id: 'true', text: 'True' },
  { id: 'false', text: 'False' },
]

/** Вопросы, подходящие секции экзамена: тип, юниты и источники. Пустой фильтр = без ограничения. */
export function sectionPool<Q extends { type: string; topic: string; sources: { sourceId: string }[] }>(
  s: { types: string[]; units: string[]; sourceIds: string[] },
  questions: Q[],
  units: { id: string; topics: string[] }[],
): Q[] {
  const topics = s.units.length ? new Set(units.filter((u) => s.units.includes(u.id)).flatMap((u) => u.topics)) : null
  const sources = s.sourceIds.length ? new Set(s.sourceIds) : null
  return questions.filter(
    (q) =>
      s.types.includes(q.type) &&
      (!topics || topics.has(q.topic)) &&
      (!sources || (q.sources.length > 0 && q.sources.every((r) => sources.has(r.sourceId)))),
  )
}

export function toPublicQuestion(q: Question): PublicQuestion {
  switch (q.type) {
    case 'tf':
      return { id: q.id, topic: q.topic, type: 'tf', prompt: q.prompt, options: TF_OPTIONS }
    case 'single':
    case 'multi':
      return { id: q.id, topic: q.topic, type: q.type, prompt: q.prompt, options: q.options }
    case 'fill':
      return { id: q.id, topic: q.topic, type: 'fill', prompt: q.prompt }
    case 'open':
      return { id: q.id, topic: q.topic, type: 'open', prompt: q.prompt, rubric: q.rubric }
  }
}
