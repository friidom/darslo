import { CheckCircle2, CircleDashed, XCircle } from 'lucide-react'
import type { PublicQuestion } from '@darslo/shared'
import type { Feedback } from '../api.ts'
import { Md } from './Md.tsx'
import { cx } from './ui.tsx'
import { tr } from '../i18n.ts'

export type Draft = { choice?: string; choices?: string[]; text?: string }

export const isAnswered = (q: PublicQuestion, d: Draft = {}) =>
  q.type === 'single' || q.type === 'tf' ? Boolean(d.choice) : q.type === 'multi' ? Boolean(d.choices?.length) : Boolean(d.text?.trim())

/** Черновик → тело запроса, как его ждёт server/src/grading.ts. */
export function toResponse(q: PublicQuestion, d: Draft = {}, selfScore?: 0 | 0.5 | 1) {
  if (q.type === 'single' || q.type === 'tf') return { choice: d.choice ?? '' }
  if (q.type === 'multi') return { choices: d.choices ?? [] }
  if (q.type === 'fill') return { text: d.text ?? '' }
  return { text: d.text ?? '', ...(selfScore !== undefined ? { selfScore } : {}) }
}

/** Ответ из сохранённой попытки → черновик (для разбора). */
export const fromResponse = (r: unknown): Draft => (r && typeof r === 'object' ? (r as Draft) : {})

const TYPE_HINT = { get single() { return tr('Один вариант') }, get multi() { return tr('Несколько вариантов') }, get fill() { return tr('Короткий ответ') }, get open() { return tr('Развёрнутый ответ') }, get tf() { return tr('верно / неверно') } }

type Props = {
  q: PublicQuestion
  draft: Draft
  onDraft?: (d: Draft) => void
  feedback?: Feedback | null
  disabled?: boolean
  label?: string
  onSelfScore?: (s: 0 | 0.5 | 1) => void
  selfScoreBusy?: boolean
}

export function QuestionView({ q, draft, onDraft, feedback, disabled, label, onSelfScore, selfScoreBusy }: Props) {
  const locked = disabled || Boolean(feedback)
  const right = new Set(feedback?.answer == null ? [] : Array.isArray(feedback.answer) ? feedback.answer : [feedback.answer])

  return (
    <fieldset className="min-w-0" disabled={locked && q.type !== 'open'}>
      <legend className="w-full">
        <span className="text-xs font-medium uppercase tracking-wide text-muted">
          {label ? `${label} · ` : ''}
          {TYPE_HINT[q.type]}
        </span>
        <Md className="mt-1.5 text-[17px] font-medium leading-snug text-ink">{q.prompt}</Md>
      </legend>

      {(q.type === 'single' || q.type === 'tf' || q.type === 'multi') && (
        <div className="mt-4 grid gap-2">
          {q.options.map((o) => {
            const picked = q.type !== 'multi' ? draft.choice === o.id : Boolean(draft.choices?.includes(o.id))
            const isRight = feedback && right.has(o.id)
            const isWrong = feedback && picked && !right.has(o.id)
            return (
              <label
                key={o.id}
                className={cx(
                  'flex items-start gap-3 rounded-lg border px-3.5 py-3 text-[15px] transition-colors',
                  !feedback && (picked ? 'border-action bg-accent/50' : 'border-divider bg-surface hover:border-action/40'),
                  isRight && 'border-success bg-success-soft',
                  isWrong && 'border-error bg-error-soft',
                  feedback && !isRight && !isWrong && 'border-divider opacity-70',
                  !locked && 'cursor-pointer',
                )}
              >
                <input
                  type={q.type !== 'multi' ? 'radio' : 'checkbox'}
                  name={q.id}
                  className="mt-[3px] size-[18px] shrink-0 accent-action"
                  checked={picked}
                  onChange={(e) => {
                    if (q.type !== 'multi') onDraft?.({ choice: o.id })
                    else {
                      const set = new Set(draft.choices ?? [])
                      if (e.target.checked) set.add(o.id)
                      else set.delete(o.id)
                      onDraft?.({ choices: q.options.map((x) => x.id).filter((id) => set.has(id)) })
                    }
                  }}
                />
                <Md className="min-w-0 flex-1">{o.text}</Md>
                {isRight && <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" aria-label={tr('Правильный вариант')} />}
                {isWrong && <XCircle size={18} className="mt-0.5 shrink-0 text-error" aria-label={tr('Неверный выбор')} />}
              </label>
            )
          })}
        </div>
      )}

      {q.type === 'fill' && (
        <input
          value={draft.text ?? ''}
          onChange={(e) => onDraft?.({ text: e.target.value })}
          placeholder={tr('Ваш ответ')}
          aria-label={tr('Ваш ответ')}
          autoComplete="off"
          className={cx(
            'mt-4 min-h-11 w-full rounded-lg border bg-surface px-3.5 text-[16px] outline-none focus:border-action',
            feedback ? (feedback.score === 1 ? 'border-success bg-success-soft' : 'border-error bg-error-soft') : 'border-divider',
          )}
        />
      )}

      {q.type === 'open' && (
        <textarea
          value={draft.text ?? ''}
          onChange={(e) => onDraft?.({ text: e.target.value })}
          readOnly={locked}
          rows={6}
          placeholder={tr('Напишите ответ своими словами')}
          aria-label={tr('Развёрнутый ответ')}
          className="mt-4 w-full resize-y rounded-lg border border-divider bg-surface px-3.5 py-3 text-[16px] leading-relaxed outline-none focus:border-action read-only:bg-canvas"
        />
      )}

      {feedback && <FeedbackPanel q={q} feedback={feedback} onSelfScore={onSelfScore} busy={selfScoreBusy} />}
    </fieldset>
  )
}

const SELF = [
  { v: 0, get label() { return tr('Не раскрыл') } },
  { v: 0.5, get label() { return tr('Частично') } },
  { v: 1, get label() { return tr('Полностью') } },
] as const

export function FeedbackPanel({ q, feedback, onSelfScore, busy }: { q: PublicQuestion; feedback: Feedback; onSelfScore?: (s: 0 | 0.5 | 1) => void; busy?: boolean }) {
  const s = feedback.score
  const verdict =
    s === null
      ? { text: tr('Сравните ответ с критериями и оцените себя'), icon: CircleDashed, cls: 'border-action/20 bg-accent/40 text-navy' }
      : s === 1
        ? { text: tr('Верно'), icon: CheckCircle2, cls: 'border-success/25 bg-success-soft text-success' }
        : s > 0
          ? { text: tr('Частично верно'), icon: CircleDashed, cls: 'border-warning/25 bg-warning-soft text-warning' }
          : { text: tr('Неверно'), icon: XCircle, cls: 'border-error/20 bg-error-soft text-error' }

  return (
    <div className="feedback-in mt-4 rounded-lg border border-divider bg-surface" role="status">
      <p className={cx('flex items-center gap-2 rounded-t-lg border-b px-4 py-2.5 text-[15px] font-semibold', verdict.cls)}>
        <verdict.icon size={18} className={s === 1 ? 'verdict-pop' : undefined} aria-hidden /> {verdict.text}
      </p>
      <div className="space-y-3 px-4 py-3 text-[15px] leading-relaxed">
        {q.type === 'fill' && feedback.answer && (
          <p>
            <span className="text-muted">{tr('Правильный ответ:')} </span>
            <strong className="font-semibold">{([] as string[]).concat(feedback.answer).join(' / ')}</strong>
          </p>
        )}
        {feedback.rubric && feedback.rubric.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-muted">{tr('Критерии')}</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {feedback.rubric.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}
        {feedback.sampleAnswer && (
          <div>
            <p className="text-sm font-semibold text-muted">{tr('Пример ответа')}</p>
            <Md className="mt-1">{feedback.sampleAnswer}</Md>
          </div>
        )}
        {feedback.explanation && (
          <div>
            <p className="text-sm font-semibold text-muted">{tr('Разбор')}</p>
            <Md className="mt-1">{feedback.explanation}</Md>
          </div>
        )}
        {q.type === 'open' && onSelfScore && (
          <div>
            <p className="text-sm font-semibold text-muted">{tr('Насколько ваш ответ покрывает критерии?')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SELF.map((o) => (
                <button
                  key={o.v}
                  type="button"
                  disabled={busy}
                  onClick={() => onSelfScore(o.v)}
                  aria-pressed={s === o.v}
                  className={cx(
                    'min-h-10 rounded-lg border px-3.5 text-sm font-medium transition-colors',
                    s === o.v ? 'border-action bg-action text-white' : 'border-divider bg-surface text-ink hover:border-action/50',
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
