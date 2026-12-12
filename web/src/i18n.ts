import { useSyncExternalStore } from 'react'
import { EN, UZ } from './i18n-dict.ts'

/**
 * Язык интерфейса: ru / uz (латиница) / en. Ключ перевода — русская строка (как в gettext), поэтому
 * код читается как раньше, а EN и UZ — словари «русская строка → перевод». Учебный контент (уроки) не переводится:
 * он на английском, как экзамен; переводятся интерфейс, термины глоссария и конспекты уроков.
 */
export type Lang = 'ru' | 'uz' | 'en'
export const LANGS: { id: Lang; short: string; name: string }[] = [
  { id: 'ru', short: 'RU', name: 'Русский' },
  { id: 'uz', short: 'UZ', name: 'Oʻzbekcha' },
  { id: 'en', short: 'EN', name: 'English' },
]
const KEY = 'darslo.lang'
const LOCALE: Record<Lang, string> = { ru: 'ru-RU', uz: 'uz-Latn-UZ', en: 'en-GB' }

const isLang = (v: unknown): v is Lang => v === 'ru' || v === 'uz' || v === 'en'
function initial(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (isLang(saved)) return saved
  } catch {
    /* приватный режим без localStorage — язык по браузеру */
  }
  const nav = (globalThis.navigator?.language ?? 'ru').slice(0, 2)
  return nav === 'uz' ? 'uz' : nav === 'en' ? 'en' : 'ru'
}

let lang: Lang = initial()
const listeners = new Set<() => void>()
function applyHtml() {
  if (!globalThis.document) return
  document.documentElement.setAttribute('lang', lang === 'uz' ? 'uz-Latn' : lang)
  document.title = tr('Darslo — подготовка к экзаменам')
}
applyHtml()

export const getLang = () => lang
export const locale = () => LOCALE[lang]
export function setLang(next: Lang) {
  if (next === lang) return
  lang = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* не сохранится между визитами — не страшно */
  }
  applyHtml()
  listeners.forEach((f) => f())
}
export const useLang = () =>
  useSyncExternalStore(
    (f) => (listeners.add(f), () => listeners.delete(f)),
    getLang,
    getLang,
  )

/** Перевод строки интерфейса. `{name}` в строке подставляется из vars. */
export function tr(key: string, vars?: Record<string, string | number>): string {
  const s = lang === 'ru' ? key : ((lang === 'en' ? EN : UZ)[key] ?? key)
  return vars ? s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? '')) : s
}

/** Число + существительное в правильной форме: «5 терминов», «5 terms», «5 ta atama». */
const NOUNS = {
  term: { ru: ['термин', 'термина', 'терминов'], en: ['term', 'terms'], uz: 'atama' },
  topic: { ru: ['тема', 'темы', 'тем'], en: ['topic', 'topics'], uz: 'mavzu' },
  question: { ru: ['вопрос', 'вопроса', 'вопросов'], en: ['question', 'questions'], uz: 'savol' },
  note: { ru: ['заметка', 'заметки', 'заметок'], en: ['note', 'notes'], uz: 'qayd' },
  point: { ru: ['балл', 'балла', 'баллов'], en: ['point', 'points'], uz: 'ball' },
  card: { ru: ['карточка', 'карточки', 'карточек'], en: ['card', 'cards'], uz: 'karta' },
} as const
export type Noun = keyof typeof NOUNS
const ruRules = new Intl.PluralRules('ru')
export function count(n: number, noun: Noun): string {
  const w = NOUNS[noun]
  if (lang === 'uz') return `${n} ta ${w.uz}`
  if (lang === 'en') return `${n} ${w.en[n === 1 ? 0 : 1]}`
  const form = ruRules.select(n)
  return `${n} ${w.ru[form === 'one' ? 0 : form === 'few' ? 1 : 2]}`
}

export const fmtDate = (d: string | number | Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Intl.DateTimeFormat(LOCALE[lang], opts).format(new Date(d))

/** Перевод термина глоссария на выбранный язык (en — сам термин, перевода нет). */
export const termTranslation = (translations: Partial<Record<Lang, string>> | undefined) =>
  lang === 'en' ? undefined : translations?.[lang]
