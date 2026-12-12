import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import { AlertTriangle, Check, FlaskConical, Inbox, Loader2 } from 'lucide-react'
import type { Mastery } from '@darslo/shared'
import type { ExamStatus, ReviewStatus } from '../api.ts'
import { tr } from '../i18n.ts'

export const cx = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(' ')

/* ---------- Кнопки ---------- */

const BTN = {
  primary: 'bg-action text-white hover:bg-action-hover disabled:bg-control',
  secondary: 'bg-surface text-action border border-divider hover:border-action/40 hover:bg-accent/40 disabled:text-control',
  ghost: 'text-action hover:bg-accent/50 disabled:text-control',
}
const BTN_BASE =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 min-h-11 text-[15px] font-medium transition-[background-color,border-color,color,transform] duration-150 active:not-disabled:scale-[0.97] disabled:cursor-not-allowed'

export function Button({ variant = 'primary', className, ...p }: ComponentProps<'button'> & { variant?: keyof typeof BTN }) {
  return <button type="button" className={cx(BTN_BASE, BTN[variant], className)} {...p} />
}

export function ButtonLink({ variant = 'primary', className, ...p }: ComponentProps<typeof Link> & { variant?: keyof typeof BTN }) {
  return <Link className={cx(BTN_BASE, BTN[variant], className)} {...p} />
}

/* ---------- Цвет курса ---------- */

// [основной, мягкий фон, текст на мягком фоне]: белый на основном ≥ 5:1, текст на мягком ≥ 6.5:1.
// Без оранжевого, зелёного, синего и красного — они заняты статусами (предупреждение, успех, действие, ошибка).
const DEMO_TONE = ['#475569', '#f1f5f9', '#334155'] as const
const TONES = [
  ['#0e7490', '#e6f6fa', '#155e75'],
  ['#a21caf', '#fbeefc', '#86198f'],
  ['#be185d', '#fdecf3', '#9d174d'],
  ['#4338ca', '#eceefe', '#3730a3'],
  ['#6d28d9', '#f1ebfd', '#5b21b6'],
] as const

/** Стабильный цвет курса по его id: CSS-переменные --tone, --tone-soft, --tone-ink. Демо — нейтральный. */
export function courseTone(id: string, demo = false): CSSProperties {
  const h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const [tone, soft, ink] = demo ? DEMO_TONE : TONES[h % TONES.length]!
  // light-dark(): светлая пара на светлой теме, осветлённая — на тёмной (color-scheme задаёт data-theme в styles.css)
  return {
    '--tone': tone,
    '--tone-soft': `light-dark(${soft}, color-mix(in oklab, ${tone} 22%, var(--color-surface)))`,
    '--tone-ink': `light-dark(${ink}, color-mix(in oklab, ${tone} 35%, white))`,
  } as CSSProperties
}

/** Монограмма курса: «Computer Algorithm» → CA, «Database» → DA. */
export function CourseMark({ title, size = 'md', className }: { title: string; size?: 'md' | 'lg'; className?: string }) {
  const words = title.split(/[\s-]+/).filter((w) => /^\p{L}/u.test(w))
  const mark = (words.length > 1 ? words[0]![0]! + words[1]![0]! : (words[0] ?? '?').slice(0, 2)).toUpperCase()
  return (
    <span aria-hidden className={cx('course-mark', size === 'lg' && 'course-mark--lg', className)}>
      {mark}
    </span>
  )
}

/* ---------- Карточки и подписи ---------- */

export function Card({ className, ...p }: ComponentProps<'div'>) {
  return <div className={cx('rounded-lg border border-divider bg-surface', className)} {...p} />
}

export function Chip({ tone = 'neutral', children, className }: { tone?: 'neutral' | 'success' | 'warning' | 'info' | 'error'; children: ReactNode; className?: string }) {
  const tones = {
    neutral: 'bg-canvas text-muted border-divider',
    success: 'bg-success-soft text-success border-success/20',
    warning: 'bg-warning-soft text-warning border-warning/20',
    info: 'bg-accent text-navy border-action/15',
    error: 'bg-error-soft text-error border-error/20',
  }
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium', tones[tone], className)}>
      {children}
    </span>
  )
}

const EXAM_STATUS: Record<ExamStatus, { label: string; tone: 'success' | 'warning' | 'neutral'; hint: string }> = {
  confirmed: { get label() { return tr('В экзамене') }, tone: 'success', get hint() { return tr('Подтверждено официальным источником') } },
  likely: { get label() { return tr('Вероятно') }, tone: 'warning', get hint() { return tr('Есть косвенные признаки, официального подтверждения нет') } },
  unverified: { get label() { return tr('Не проверено') }, tone: 'neutral', get hint() { return tr('Нет данных, входит ли тема в экзамен') } },
}
export function ExamStatusChip({ status }: { status: ExamStatus }) {
  const s = EXAM_STATUS[status]
  return (
    <span title={s.hint}>
      <Chip tone={s.tone}>{s.label}</Chip>
    </span>
  )
}

/* ---------- Уровни освоения (идея со страницы прогресса Khan Academy, своя графика) ---------- */

export const MASTERY: Record<Mastery, { label: string; box: string }> = {
  not_started: { get label() { return tr('Не начато') }, box: 'bg-divider' },
  studied: { get label() { return tr('Изучено') }, box: 'border-2 border-action/50 bg-accent' },
  proficient: { get label() { return tr('Уверенно') }, box: 'border-2 border-action bg-action/70' },
  mastered: { get label() { return tr('Освоено') }, box: 'border-2 border-solid bg-solid' },
}

export function MasteryIcon({ mastery, size = 18 }: { mastery: Mastery; size?: number }) {
  const m = MASTERY[mastery]
  return (
    <span
      role="img"
      aria-label={m.label}
      title={m.label}
      className={cx('inline-grid shrink-0 place-items-center', m.box)}
      style={{ width: size, height: size, borderRadius: Math.round(size / 4) }}
    >
      {mastery === 'mastered' && <Check className="text-white" size={size - 6} strokeWidth={3} />}
    </span>
  )
}

export function MasteryLegend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
      {(Object.keys(MASTERY) as Mastery[]).map((m) => (
        <li key={m} className="flex items-center gap-1.5">
          <MasteryIcon mastery={m} size={14} />
          {MASTERY[m].label}
        </li>
      ))}
    </ul>
  )
}

export function ProgressBar({ value, label, tone }: { value: number; label: string; tone?: boolean }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100)
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-divider">
      <div className={cx('h-full rounded-full transition-[width] duration-500', tone ? 'bg-(--tone)' : 'bg-success')} style={{ width: `${pct}%` }} />
    </div>
  )
}

/* ---------- Состояния ---------- */

export function DemoBanner() {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-sm text-ink">
      <FlaskConical size={18} className="mt-0.5 shrink-0 text-warning" aria-hidden />
      <p>
        <strong className="font-semibold">{tr('Демо-данные.')}</strong> <span className="sm:hidden">{tr('Не учебный материал и не требования экзамена.')}</span>
        <span className="hidden sm:inline">{tr('Курс показывает, как работает платформа. Это не учебный материал и не требования реального экзамена.')}</span>
      </p>
    </div>
  )
}

export function Loading({ label = tr('Загрузка…') }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-muted" role="status">
      <Loader2 size={18} className="animate-spin" aria-hidden />
      {label}
    </div>
  )
}

export function ErrorState({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <Card className="mx-auto my-10 max-w-md p-6 text-center">
      <AlertTriangle className="mx-auto text-error" aria-hidden />
      <p className="mt-3 font-medium">{tr('Не получилось загрузить')}</p>
      <p className="mt-1 text-sm text-muted">{error instanceof Error ? error.message : tr('Проверьте, что сервер запущен.')}</p>
      {retry && (
        <Button variant="secondary" className="mt-4" onClick={retry}>
          {tr('Повторить')}
        </Button>
      )}
    </Card>
  )
}

export function EmptyState({ title, children, icon }: { title: string; children?: ReactNode; icon?: ReactNode }) {
  return (
    <Card className="px-6 py-10 text-center">
      <div className="mx-auto grid size-11 place-items-center rounded-full bg-accent text-navy">{icon ?? <Inbox size={20} aria-hidden />}</div>
      <p className="mt-3 font-semibold">{title}</p>
      {children && <div className="mx-auto mt-1.5 max-w-prose text-sm text-muted">{children}</div>}
    </Card>
  )
}

export function PageTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-5">
      <h1 className="text-[22px] font-semibold leading-tight text-navy sm:text-2xl">{children}</h1>
      {sub && <p className="mt-1 text-[15px] text-muted">{sub}</p>}
    </div>
  )
}
