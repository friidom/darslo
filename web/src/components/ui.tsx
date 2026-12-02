import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'
import { AlertTriangle, Check, FlaskConical, Inbox, Loader2 } from 'lucide-react'
import type { Mastery } from '@darslo/shared'
import type { ExamStatus, ReviewStatus } from '../api.ts'

export const cx = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(' ')

/* ---------- Кнопки ---------- */

const BTN = {
  primary: 'bg-action text-white hover:bg-action-hover disabled:bg-control',
  secondary: 'bg-surface text-action border border-divider hover:border-action/40 hover:bg-accent/40 disabled:text-control',
  ghost: 'text-action hover:bg-accent/50 disabled:text-control',
}
const BTN_BASE =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 min-h-11 text-[15px] font-medium transition-colors disabled:cursor-not-allowed'

export function Button({ variant = 'primary', className, ...p }: ComponentProps<'button'> & { variant?: keyof typeof BTN }) {
  return <button type="button" className={cx(BTN_BASE, BTN[variant], className)} {...p} />
}

export function ButtonLink({ variant = 'primary', className, ...p }: ComponentProps<typeof Link> & { variant?: keyof typeof BTN }) {
  return <Link className={cx(BTN_BASE, BTN[variant], className)} {...p} />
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
  confirmed: { label: 'В экзамене', tone: 'success', hint: 'Подтверждено официальным источником' },
  likely: { label: 'Вероятно', tone: 'warning', hint: 'Есть косвенные признаки, официального подтверждения нет' },
  unverified: { label: 'Не проверено', tone: 'neutral', hint: 'Нет данных, входит ли тема в экзамен' },
}
export function ExamStatusChip({ status }: { status: ExamStatus }) {
  const s = EXAM_STATUS[status]
  return (
    <span title={s.hint}>
      <Chip tone={s.tone}>{s.label}</Chip>
    </span>
  )
}

/** Видно только в dev-сборке: в prod непроверенный контент не попадает. */
export function ReviewChip({ status }: { status: ReviewStatus }) {
  if (status === 'approved') return null
  const label = { draft: 'Черновик', in_review: 'На проверке', retired: 'Снято' }[status]
  return <Chip tone="warning">{label}</Chip>
}

/* ---------- Уровни освоения (идея со страницы прогресса Khan Academy, своя графика) ---------- */

export const MASTERY: Record<Mastery, { label: string; box: string }> = {
  not_started: { label: 'Не начато', box: 'bg-[#dfe5ec]' },
  studied: { label: 'Изучено', box: 'border-2 border-action/50 bg-accent' },
  proficient: { label: 'Уверенно', box: 'border-2 border-action bg-action/70' },
  mastered: { label: 'Освоено', box: 'border-2 border-navy bg-navy' },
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

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100)
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-divider">
      <div className="h-full rounded-full bg-success transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </div>
  )
}

/* ---------- Состояния ---------- */

export function DemoBanner() {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-sm text-ink">
      <FlaskConical size={18} className="mt-0.5 shrink-0 text-warning" aria-hidden />
      <p>
        <strong className="font-semibold">Демо-данные.</strong> <span className="sm:hidden">Не учебный материал и не требования экзамена.</span>
        <span className="hidden sm:inline">Курс показывает, как работает платформа. Это не учебный материал и не требования реального экзамена.</span>
      </p>
    </div>
  )
}

export function Loading({ label = 'Загрузка…' }: { label?: string }) {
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
      <p className="mt-3 font-medium">Не получилось загрузить</p>
      <p className="mt-1 text-sm text-muted">{error instanceof Error ? error.message : 'Проверьте, что сервер запущен.'}</p>
      {retry && (
        <Button variant="secondary" className="mt-4" onClick={retry}>
          Повторить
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
