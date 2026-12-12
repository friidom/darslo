import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useQueries } from '@tanstack/react-query'
import { ArrowLeftRight, Check, RotateCcw, Search, X } from 'lucide-react'
import { get, useCourses, type Term } from '../api.ts'
import { LANGS, count, getLang, termTranslation, tr } from '../i18n.ts'
import { MAX_BOX, checkAnswer, maskTerm, nextBox, pickNext } from '../lab/terms.ts'
import { Md } from './Md.tsx'
import { Button, Card, EmptyState, ErrorState, Loading, cx } from './ui.tsx'

type TermCard = Term & { key: string; courseId: string; course: string }
export type TrainerMode = 'cards' | 'type' | 'search'

/** Ящики Лейтнера по карточкам: { "<courseId>/<slug>": 0..5 } — только в этом браузере. */
const LKEY = 'darslo.leitner'
function loadBoxes(): Record<string, number> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(LKEY) ?? '{}')
    return v && typeof v === 'object' ? (v as Record<string, number>) : {}
  } catch {
    return {}
  }
}
function saveBoxes(b: Record<string, number>) {
  try {
    localStorage.setItem(LKEY, JSON.stringify(b))
  } catch {
    /* без localStorage прогресс живёт до перезагрузки */
  }
}
const norm = (s: string) => s.toLowerCase().replace(/\u0451/g, '\u0435')

export function TermTrainer({ course, mode, onChange }: { course: string | null; mode: TrainerMode; onChange: (p: { course?: string | null; mode?: TrainerMode }) => void }) {
  const courses = useCourses()
  const list = (courses.data ?? []).filter((c) => !c.demo && c.termsCount > 0)
  const glossaries = useQueries({
    queries: list.map((c) => ({ queryKey: ['glossary', c.id], queryFn: () => get<Term[]>(`/courses/${c.id}/glossary`) })),
  })

  if (courses.isPending || glossaries.some((g) => g.isPending)) return <Loading />
  const failed = courses.error ?? glossaries.find((g) => g.error)?.error
  if (failed) return <ErrorState error={failed} retry={() => location.reload()} />
  if (!list.length) return <EmptyState title={tr('Терминов пока нет')}>{tr('Термины появятся вместе с уроками курсов.')}</EmptyState>

  const all: TermCard[] = list.flatMap((c, i) =>
    (glossaries[i]?.data ?? []).map((t) => ({ ...t, key: `${c.id}/${t.slug}`, courseId: c.id, course: c.shortTitle ?? c.title })),
  )
  const cards = course ? all.filter((c) => c.courseId === course) : all
  const MODES: { id: TrainerMode; label: string }[] = [
    { id: 'cards', label: tr('Карточки') },
    { id: 'type', label: tr('Проверка: введи термин') },
    { id: 'search', label: tr('Поиск') },
  ]

  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={tr('Курс')}>
        {[{ id: null, title: tr('Все курсы'), n: all.length }, ...list.map((c) => ({ id: c.id, title: c.shortTitle ?? c.title, n: c.termsCount }))].map((c) => (
          <button
            key={c.id ?? 'all'}
            type="button"
            aria-pressed={course === c.id}
            onClick={() => onChange({ course: c.id })}
            className={cx(
              'min-h-9 rounded-full border px-3.5 text-sm font-medium transition-colors',
              course === c.id ? 'border-solid bg-solid text-white' : 'border-divider bg-surface text-ink hover:border-action/40',
            )}
          >
            {c.title} <span className={cx('tabular-nums', course === c.id ? 'text-white/70' : 'text-muted')}>{c.n}</span>
          </button>
        ))}
      </div>
      <div role="tablist" aria-label={tr('Режим')} className="mt-4 flex gap-1 border-b border-divider">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => onChange({ mode: m.id })}
            className={cx('-mb-px border-b-2 px-3 py-2.5 text-[15px] font-medium', mode === m.id ? 'border-action text-navy' : 'border-transparent text-muted hover:text-ink')}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="mt-5">
        {mode === 'search' ? <TermSearch cards={cards} /> : <Drill key={`${course}:${mode}`} cards={cards} typed={mode === 'type'} />}
      </div>
    </div>
  )
}

function Translation({ t }: { t: Term }) {
  const v = termTranslation(t.translations)
  if (!v) return null
  return (
    <p className="text-[15px]">
      <span className="text-muted">{LANGS.find((l) => l.id === getLang())?.name}:</span> <span className="font-medium">{v}</span>
    </p>
  )
}

function Drill({ cards, typed }: { cards: TermCard[]; typed: boolean }) {
  const [boxes, setBoxes] = useState(loadBoxes)
  const [cur, setCur] = useState(() => pickNext(cards, loadBoxes(), null))
  const [defFirst, setDefFirst] = useState(false)
  const [shown, setShown] = useState(false)
  const [answer, setAnswer] = useState('')
  const [verdict, setVerdict] = useState<ReturnType<typeof checkAnswer> | null>(null)
  const [stats, setStats] = useState({ right: 0, total: 0 })
  const input = useRef<HTMLInputElement>(null)

  const grade = (knew: boolean) => {
    if (!cur) return
    const next = { ...boxes, [cur.key]: nextBox(boxes[cur.key] ?? 0, knew) }
    setBoxes(next)
    saveBoxes(next)
    setStats((s) => ({ right: s.right + (knew ? 1 : 0), total: s.total + 1 }))
    setCur(pickNext(cards, next, cur.key))
    setShown(false)
    setAnswer('')
    setVerdict(null)
    requestAnimationFrame(() => input.current?.focus())
  }
  const check = (e: FormEvent) => {
    e.preventDefault()
    if (!cur || shown) return
    setVerdict(checkAnswer(answer, cur.term))
    setShown(true)
  }

  // Карточки: пробел — показать ответ, 1 — не помню, 2 — помню. Проверка: Enter после ответа — дальше.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typed) {
        if (shown && e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) grade(verdict !== 'wrong')
        return
      }
      const el = e.target instanceof HTMLElement ? e.target : null
      if (el?.closest('input, textarea, select, [contenteditable="true"]') || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === ' ' && !shown && !el?.closest('button, a')) {
        e.preventDefault()
        setShown(true)
      } else if (shown && (e.key === '1' || e.key === '2')) grade(e.key === '2')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!cur) return <EmptyState title={tr('Карточек нет')}>{tr('Выберите другой курс.')}</EmptyState>

  const box = (k: string) => boxes[k] ?? 0
  const learned = cards.filter((c) => box(c.key) === MAX_BOX).length
  const learning = cards.filter((c) => box(c.key) > 0 && box(c.key) < MAX_BOX).length
  const reset = () => {
    if (!confirm(tr('Сбросить прогресс по этим карточкам?'))) return
    const next = { ...boxes }
    for (const c of cards) delete next[c.key]
    setBoxes(next)
    saveBoxes(next)
  }
  const askDef = typed || defFirst

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start">
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-divider px-5 py-2.5 text-sm text-muted">
          <span>
            {cur.course} · {tr('ящик {n} из {m}', { n: box(cur.key), m: MAX_BOX })}
          </span>
          {!typed && (
            <button type="button" onClick={() => (setDefFirst(!defFirst), setShown(false))} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-canvas hover:text-ink">
              <ArrowLeftRight size={15} aria-hidden /> {defFirst ? tr('Определение → термин') : tr('Термин → определение')}
            </button>
          )}
        </div>
        <div className="min-h-56 px-5 py-6 sm:px-7" aria-live="polite">
          {askDef ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">{tr('Какой это термин?')}</p>
              <Md className="mt-2 text-[17px] leading-relaxed">{maskTerm(cur.definition, cur.term)}</Md>
            </>
          ) : (
            <p className="text-[26px] font-semibold leading-tight text-navy text-balance">{cur.term}</p>
          )}

          {typed && (
            <form onSubmit={check} className="mt-5 flex flex-wrap gap-2">
              <input
                ref={input}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={shown}
                autoFocus
                autoComplete="off"
                spellCheck={false}
                aria-label={tr('Ваш ответ')}
                placeholder={tr('Термин на английском')}
                className="min-h-11 min-w-0 flex-1 rounded-lg border border-divider bg-surface px-3.5 text-[16px] outline-none focus:border-action disabled:bg-canvas"
              />
              {!shown && (
                <>
                  <Button type="submit" disabled={!answer.trim()}>
                    {tr('Проверить')}
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => (setVerdict('wrong'), setShown(true))}>
                    {tr('Не знаю')}
                  </Button>
                </>
              )}
            </form>
          )}

          {shown && (
            <div className="mt-5 space-y-2 border-t border-divider pt-4">
              {verdict && (
                <p className={cx('inline-flex items-center gap-1.5 font-medium', verdict === 'wrong' ? 'text-error' : 'text-success')}>
                  {verdict === 'wrong' ? <X size={18} aria-hidden /> : <Check size={18} aria-hidden />}
                  {verdict === 'exact' ? tr('Верно') : verdict === 'typo' ? tr('Верно, но с опечаткой') : tr('Неверно')}
                </p>
              )}
              {askDef ? <p className="text-[22px] font-semibold text-navy">{cur.term}</p> : <Md className="text-[16px] leading-relaxed">{cur.definition}</Md>}
              <Translation t={cur} />
              {typed && <Md className="text-sm leading-relaxed text-muted">{cur.definition}</Md>}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-divider bg-canvas/60 px-5 py-3">
          {!shown && !typed && (
            <Button onClick={() => setShown(true)}>
              {tr('Показать ответ')} <kbd className="ml-1 hidden rounded bg-white/20 px-1.5 text-xs sm:inline">{tr('Пробел')}</kbd>
            </Button>
          )}
          {shown && !typed && (
            <>
              <Button variant="secondary" onClick={() => grade(false)}>
                {tr('Не помню')} <kbd className="hidden text-xs text-muted sm:inline">1</kbd>
              </Button>
              <Button onClick={() => grade(true)}>
                {tr('Помню')} <kbd className="hidden rounded bg-white/20 px-1.5 text-xs sm:inline">2</kbd>
              </Button>
            </>
          )}
          {shown && typed && <Button onClick={() => grade(verdict !== 'wrong')}>{tr('Дальше')}</Button>}
        </div>
      </Card>

      <Card className="p-5">
        <p className="text-sm font-semibold text-navy">{tr('Прогресс набора')}</p>
        <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-divider" aria-hidden>
          <span className="bg-success" style={{ width: `${(learned / cards.length) * 100}%` }} />
          <span className="bg-action/60" style={{ width: `${(learning / cards.length) * 100}%` }} />
        </div>
        <dl className="mt-3 space-y-1 text-sm">
          {[
            [tr('Выучено'), learned, 'bg-success'],
            [tr('В процессе'), learning, 'bg-action/60'],
            [tr('Новые'), cards.length - learned - learning, 'bg-divider'],
          ].map(([label, n, dot]) => (
            <div key={label} className="flex items-center gap-2">
              <span className={cx('size-2.5 rounded-full', dot as string)} />
              <dt className="flex-1 text-muted">{label}</dt>
              <dd className="font-medium tabular-nums">{n}</dd>
            </div>
          ))}
        </dl>
        {stats.total > 0 && (
          <p className="mt-4 border-t border-divider pt-3 text-sm text-muted">{tr('За сессию: {a} из {b} верно', { a: stats.right, b: stats.total })}</p>
        )}
        <p className="mt-4 text-xs leading-relaxed text-muted">
          {tr('Карточки, которые вы не помните, выпадают чаще; выученные — редко. Прогресс хранится в этом браузере.')}
        </p>
        <button type="button" onClick={reset} className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-error">
          <RotateCcw size={14} aria-hidden /> {tr('Сбросить прогресс')}
        </button>
      </Card>
    </div>
  )
}

function TermSearch({ cards }: { cards: TermCard[] }) {
  const [q, setQ] = useState('')
  const s = norm(q.trim())
  const hits = s ? cards.filter((c) => norm([c.term, c.definition, ...Object.values(c.translations)].join(' ')).includes(s)) : cards
  const LIMIT = 60
  return (
    <div className="mx-auto max-w-3xl">
      <label className="relative block">
        <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-control" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={tr('Поиск по термину, определению или переводу')}
          aria-label={tr('Поиск терминов')}
          className="min-h-12 w-full rounded-lg border border-divider bg-surface pl-11 pr-4 text-[16px] outline-none focus:border-action"
        />
      </label>
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        {hits.length > LIMIT ? tr('Показано {a} из {b}', { a: LIMIT, b: hits.length }) : count(hits.length, 'term')}
      </p>
      <ul className="mt-3 space-y-2.5">
        {hits.slice(0, LIMIT).map((c) => (
          <li key={c.key}>
            <Card className="p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <Link to={`/courses/${c.courseId}/glossary#${c.slug}`} className="text-[16px] font-semibold text-navy hover:text-action">
                  {c.term}
                </Link>
                <span className="text-xs font-medium text-muted">{c.course}</span>
              </div>
              <Md className="mt-1 text-[15px] leading-relaxed">{c.definition}</Md>
              <div className="mt-1.5">
                <Translation t={c} />
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
