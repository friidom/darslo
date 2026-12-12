import { useQuery } from '@tanstack/react-query'
import type { ExamBlueprint, Mastery, PublicQuestion, Resource } from '@darslo/shared'
import { tr } from './i18n.ts'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    ...init,
  })
  const body = await res.json().catch(() => ({}))
  // сервер отвечает русской строкой — она же ключ перевода (словарь в i18n-dict.ts)
  if (!res.ok) throw new ApiError(res.status, body.error ? tr(body.error) : tr('Ошибка {n}', { n: res.status }))
  return body as T
}

export const get = <T>(path: string) => request<T>(path)
export const post = <T>(path: string, data?: unknown) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(data ?? {}) })
export const patch = <T>(path: string, data: unknown) => request<T>(path, { method: 'PATCH', body: JSON.stringify(data) })
export const del = <T>(path: string) => request<T>(path, { method: 'DELETE' })

/* ---------- Типы ответов API ---------- */

export type ReviewStatus = 'draft' | 'in_review' | 'approved' | 'retired'
export type ExamStatus = 'confirmed' | 'likely' | 'unverified'

export type CourseSummary = {
  id: string
  title: string
  shortTitle: string | null
  description: string
  language: 'ru' | 'uz' | 'en'
  demo: boolean
  status: 'draft' | 'published'
  exam: {
    date: string | null
    dateStatus: ExamStatus
    formats: string[]
    durationMinutes: number | null
    notes: string
  }
  topicsCount: number
  questionsCount: number
  termsCount: number
  firstTopicId: string | null
}

export type TopicSummary = {
  id: string
  title: string
  unitId: string | null
  examStatus: ExamStatus
  estMinutes: number | null
  reviewStatus: ReviewStatus
  origin: 'human' | 'ai-assisted'
  questionsCount: number
}

export type CourseDetail = CourseSummary & {
  instructors: string[]
  units: { id: string; title: string; topics: string[] }[]
  topics: TopicSummary[]
  blueprint: ExamBlueprint | null
  sourcesCount: number
}

export type Term = {
  slug: string
  term: string
  definition: string
  translations: { ru?: string; uz?: string; en?: string }
  reviewStatus: ReviewStatus
}

export type TopicDetail = {
  course: { id: string; title: string; demo: boolean }
  topic: Omit<TopicSummary, 'questionsCount'> & { body: string; summary: { en?: string; ru?: string; uz?: string } | null; resources: Resource[] }
  unit: { id: string; title: string } | null
  terms: Term[]
  checkpoints: PublicQuestion[]
  sources: { sourceId: string; pages?: string; title: string; locator: string }[]
  prev: { id: string; title: string } | null
  next: { id: string; title: string } | null
}

export type Material = {
  id: string
  title: string
  kind: string
  kindConfirmed: boolean
  locator: string
  parts: number
  extraction: string
  publishable: boolean
  addedAt: string
}

export type TopicProgress = { read: boolean; mastery: Mastery; answered: number; recentAvg: number | null }
export type CourseProgress = {
  readiness: number | null
  confirmedTopics: number
  topics: Record<string, TopicProgress>
  weakTopics: string[]
}

export type Feedback = {
  score: number | null
  answer?: string | string[]
  explanation?: string
  rubric?: string[]
  sampleAnswer?: string
}

export type AttemptStart = {
  id: string
  mode: 'practice' | 'exam'
  courseId: string
  durationMinutes: number | null
  sections: { id: string; title: string; points: number | null; requested: number; questionIds: string[] }[] | null
  questions: PublicQuestion[]
}

export type ResultItem =
  | { questionId: string; missing: true; score: number | null }
  | ({ questionId: string; question: PublicQuestion; response: unknown; score: number | null } & Feedback)

export type AttemptResults = {
  id: string
  courseId: string
  mode: string
  contentChanged: boolean
  score: number
  maxScore: number
  unanswered: number
  ungraded: number
  sections: { id: string; title: string; points: number | null; score: number; max: number; scaled: number | null }[] | null
  byTopic: { topicId: string; title: string; score: number; max: number }[]
  weakTopics: string[]
  items: ResultItem[]
}

export type Note = {
  id: string
  topicId: string
  /** Выделенный фрагмент; пусто — заметка к уроку целиком */
  quote: string
  occurrence: number
  /** Мысль пользователя; пусто — просто выделение */
  text: string
  createdAt: string
  updatedAt: string
}

/* ---------- Хуки ---------- */

export const useMeta = () =>
  useQuery({ queryKey: ['meta'], queryFn: () => get<{ contentVersion: string; mode: 'dev' | 'prod' }>('/meta') })
export const useCourses = () => useQuery({ queryKey: ['courses'], queryFn: () => get<CourseSummary[]>('/courses') })
export const useCourse = (id: string) =>
  useQuery({ queryKey: ['course', id], queryFn: () => get<CourseDetail>(`/courses/${id}`) })
export const useTopic = (courseId: string, topicId: string) =>
  useQuery({ queryKey: ['topic', courseId, topicId], queryFn: () => get<TopicDetail>(`/courses/${courseId}/topics/${topicId}`) })
export const useGlossary = (id: string) =>
  useQuery({ queryKey: ['glossary', id], queryFn: () => get<Term[]>(`/courses/${id}/glossary`) })
export const useMaterials = (id: string) =>
  useQuery({ queryKey: ['materials', id], queryFn: () => get<Material[]>(`/courses/${id}/materials`) })
export const useProgress = (id: string) =>
  useQuery({ queryKey: ['progress', id], queryFn: () => get<CourseProgress>(`/courses/${id}/progress`) })
export const useMe = () =>
  useQuery({
    queryKey: ['me'],
    queryFn: () => get<{ lastVisited: { courseId: string; topicId: string } | null }>('/me'),
  })
export const useNotes = (courseId: string) =>
  useQuery({ queryKey: ['notes', courseId], queryFn: () => get<Note[]>(`/courses/${courseId}/notes`) })
