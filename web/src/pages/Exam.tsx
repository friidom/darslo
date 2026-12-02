import { useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, ChevronLeft, ChevronRight, Clock, Timer } from 'lucide-react'
import type { PublicQuestion } from '@darslo/shared'
import { post, type AttemptResults, type AttemptStart } from '../api.ts'
import { useCourseCtx } from '../components/CourseLayout.tsx'
import { fromResponse, isAnswered, QuestionView, toResponse, type Draft } from '../components/QuestionView.tsx'
import { ResultsSummary } from '../components/Results.tsx'
import { Button, Card, Chip, EmptyState, PageTitle, cx } from '../components/ui.tsx'

const TYPE = { single: 'один вариант', multi: 'несколько вариантов', fill: 'короткий ответ', open: 'развёрнутый ответ' }

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function Exam() {
  const { course } = useCourseCtx()
  const qc = useQueryClient()
  const bp = course.blueprint
  const [attempt, setAttempt] = useState<AttemptStart | null>(null)
  const [results, setResults] = useState<AttemptResults | null>(null)

  const start = useMutation({
    mutationFn: () => post<AttemptStart>('/attempts', { courseId: course.id, mode: 'exam' }),
    onSuccess: (a) => {
      setResults(null)
      setAttempt(a)
    },
  })

  if (!bp || bp.sections.length === 0)
    return (
      <EmptyState title="Формат экзамена ещё не задан" icon={<Timer size={20} aria-hidden />}>
        Симулятор повторяет реальную структуру экзамена, поэтому он появится, когда команда опишет формат по официальным требованиям
        (exam-blueprint.yaml).
      </EmptyState>
    )

  if (attempt && results)
    return (
      <ExamResults
        results={results}
        onResults={setResults}
        onRestart={() => {
          setAttempt(null)
          setResults(null)
        }}
      />
    )

  if (attempt)
    return (
      <ExamRun
        attempt={attempt}
        onDone={(r) => {
          setResults(r)
          qc.invalidateQueries({ queryKey: ['progress', course.id] })
        }}
      />
    )

  const total = bp.sections.reduce((s, x) => s + x.count, 0)
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle sub="Структура, время и типы вопросов — как на экзамене. Ответы и разбор — после завершения.">Симулятор экзамена</PageTitle>
      {bp.status !== 'confirmed' && (
        <p className="mb-4 flex items-start gap-2 rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-sm">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warning" aria-hidden />
          Формат не подтверждён официальным источником. Симулятор приблизительный.
        </p>
      )}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-divider px-5 py-4 text-[15px]">
          <span className="flex items-center gap-1.5">
            <Clock size={16} className="text-muted" aria-hidden />
            {bp.durationMinutes ? `${bp.durationMinutes} мин` : 'Без ограничения времени'}
          </span>
          <span>{total} вопросов</span>
          {bp.status === 'confirmed' ? <Chip tone="success">Формат подтверждён</Chip> : <Chip tone="warning">Формат не подтверждён</Chip>}
        </div>
        <ul className="divide-y divide-divider">
          {bp.sections.map((s) => (
            <li key={s.id} className="flex items-start justify-between gap-4 px-5 py-3.5">
              <span>
                <span className="block font-medium">{s.title}</span>
                <span className="text-sm text-muted">{s.types.map((t) => TYPE[t]).join(', ')}</span>
              </span>
              <span className="shrink-0 text-right text-sm">
                {s.count} вопр.
                {s.points != null && <span className="block text-muted">{s.points} балл.</span>}
              </span>
            </li>
          ))}
        </ul>
        {bp.notes && <p className="border-t border-divider px-5 py-3 text-sm text-muted">{bp.notes}</p>}
      </Card>
      {start.isError && <p className="mt-3 text-sm text-error">{start.error.message}</p>}
      <Button className="mt-5 w-full sm:w-auto" onClick={() => start.mutate()} disabled={start.isPending}>
        Начать экзамен
      </Button>
    </div>
  )
}

/* ---------- Прохождение ---------- */

function ExamRun({ attempt, onDone }: { attempt: AttemptStart; onDone: (r: AttemptResults) => void }) {
  const qs = attempt.questions
  const [i, setI] = useState(0)
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const dirty = useRef(new Set<string>())
  const [confirming, setConfirming] = useState(false)
  const [deadline] = useState(() => (attempt.durationMinutes ? Date.now() + attempt.durationMinutes * 60_000 : null))
  const [now, setNow] = useState(() => Date.now())

  const save = async (q: PublicQuestion) => {
    if (!dirty.current.has(q.id) || !isAnswered(q, drafts[q.id])) return
    dirty.current.delete(q.id)
    await post(`/attempts/${attempt.id}/answers`, { questionId: q.id, response: toResponse(q, drafts[q.id]) })
  }
  const finish = useMutation({
    mutationFn: async () => {
      for (const q of qs) await save(q)
      return post<AttemptResults>(`/attempts/${attempt.id}/finish`)
    },
    onSuccess: onDone,
  })
  const go = (n: number) => {
    save(qs[i]!).catch(() => dirty.current.add(qs[i]!.id))
    setI(n)
    setConfirming(false)
  }

  // таймер; по истечении — автоматическое завершение
  useEffect(() => {
    if (!deadline) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [deadline])
  const left = deadline ? deadline - now : null
  useEffect(() => {
    if (left !== null && left <= 0 && finish.isIdle) finish.mutate()
  }, [left, finish])

  const q = qs[i]!
  const answered = qs.filter((x) => isAnswered(x, drafts[x.id])).length
  const groups = attempt.sections?.map((s) => ({ title: s.title, ids: s.questionIds })) ?? [{ title: '', ids: qs.map((x) => x.id) }]
  const index = new Map(qs.map((x, n) => [x.id, n]))
  const section = attempt.sections?.find((s) => s.questionIds.includes(q.id))

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
      <div className="sticky top-14 z-20 -mx-4 flex items-center justify-between border-b border-divider bg-canvas/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <span className="text-sm text-muted">
          {i + 1} / {qs.length}
        </span>
        {left !== null && <TimerBadge left={left} total={attempt.durationMinutes! * 60_000} />}
      </div>

      <Card className="p-4 sm:p-6">
        <QuestionView
          key={q.id}
          q={q}
          label={`${section ? `${section.title} · ` : ''}Вопрос ${i + 1}`}
          draft={drafts[q.id] ?? {}}
          onDraft={(d) => {
            dirty.current.add(q.id)
            setDrafts((x) => ({ ...x, [q.id]: d }))
          }}
          disabled={finish.isPending}
        />
        <div className="mt-6 flex items-center justify-between gap-2">
          <Button variant="secondary" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Предыдущий вопрос">
            <ChevronLeft size={18} aria-hidden /> <span className="hidden sm:inline">Назад</span>
          </Button>
          {i < qs.length - 1 ? (
            <Button onClick={() => go(i + 1)}>
              Дальше <ChevronRight size={18} aria-hidden />
            </Button>
          ) : (
            <Button onClick={() => setConfirming(true)}>Завершить</Button>
          )}
        </div>
      </Card>

      <aside className="space-y-4 lg:sticky lg:top-20">
        {left !== null && (
          <Card className="hidden items-center justify-between p-4 lg:flex">
            <span className="text-sm text-muted">Осталось</span>
            <TimerBadge left={left} total={attempt.durationMinutes! * 60_000} />
          </Card>
        )}
        <Card className="p-4">
          <p className="text-sm font-semibold">
            Отвечено {answered} из {qs.length}
          </p>
          {groups.map((g) => (
            <div key={g.title} className="mt-3">
              {g.title && <p className="mb-1.5 text-xs text-muted">{g.title}</p>}
              <div className="grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-1.5">
                {g.ids.map((id) => {
                  const n = index.get(id)!
                  const done = isAnswered(qs[n]!, drafts[id])
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => go(n)}
                      aria-label={`Вопрос ${n + 1}${done ? ', есть ответ' : ''}`}
                      aria-current={n === i ? 'step' : undefined}
                      className={cx(
                        'grid aspect-square min-h-10 place-items-center rounded-md border text-sm font-medium',
                        done ? 'border-action/30 bg-accent text-navy' : 'border-divider bg-surface text-muted',
                        n === i && 'ring-2 ring-action ring-offset-1',
                      )}
                    >
                      {n + 1}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          {confirming ? (
            <div className="mt-4 rounded-lg border border-divider bg-canvas p-3 text-sm">
              <p>
                Завершить экзамен?
                {qs.length - answered > 0 && <span className="text-warning"> Без ответа: {qs.length - answered}.</span>}
              </p>
              <div className="mt-3 flex gap-2">
                <Button className="min-h-10 flex-1 px-3 text-sm" onClick={() => finish.mutate()} disabled={finish.isPending}>
                  Завершить
                </Button>
                <Button variant="secondary" className="min-h-10 px-3 text-sm" onClick={() => setConfirming(false)}>
                  Нет
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="secondary" className="mt-4 w-full" onClick={() => setConfirming(true)}>
              Завершить экзамен
            </Button>
          )}
          {finish.isError && <p className="mt-2 text-sm text-error">{finish.error.message}</p>}
        </Card>
      </aside>
    </div>
  )
}

function TimerBadge({ left, total }: { left: number; total: number }) {
  const low = left < Math.max(60_000, total * 0.1)
  return (
    <span className={cx('inline-flex items-center gap-1.5 font-mono text-[17px] font-medium tabular-nums', low ? 'text-error' : 'text-ink')} role="timer" aria-live="off">
      <Clock size={16} aria-hidden /> {mmss(left)}
    </span>
  )
}

/* ---------- Итоги и разбор ---------- */

function ExamResults({ results, onResults, onRestart }: { results: AttemptResults; onResults: (r: AttemptResults) => void; onRestart: () => void }) {
  const selfScore = useMutation({
    mutationFn: ({ q, text, s }: { q: PublicQuestion; text: string; s: 0 | 0.5 | 1 }) =>
      post<AttemptResults>(`/attempts/${results.id}/answers`, { questionId: q.id, response: { text, selfScore: s } }),
    onSuccess: onResults,
  })

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle sub="Развёрнутые ответы оцените сами по критериям — балл пересчитается.">Итоги симулятора</PageTitle>
      <ResultsSummary r={results} />
      <h2 className="mb-3 mt-8 text-lg font-semibold">Разбор</h2>
      <div className="space-y-3">
        {results.items.map((it, n) =>
          'missing' in it ? (
            <Card key={it.questionId} className="p-4 text-sm text-muted">
              Вопрос {n + 1} снят с публикации после попытки.
            </Card>
          ) : (
            <Card key={it.questionId} className="p-4 sm:p-5">
              {it.response == null && <Chip className="mb-2">Без ответа</Chip>}
              <QuestionView
                q={it.question}
                label={`Вопрос ${n + 1}`}
                draft={fromResponse(it.response)}
                feedback={{ score: it.score, answer: it.answer, explanation: it.explanation, rubric: it.rubric, sampleAnswer: it.sampleAnswer }}
                onSelfScore={
                  it.question.type === 'open' && it.response != null
                    ? (s) => selfScore.mutate({ q: it.question, text: fromResponse(it.response).text ?? '', s })
                    : undefined
                }
                selfScoreBusy={selfScore.isPending}
              />
            </Card>
          ),
        )}
      </div>
      {selfScore.isError && <p className="mt-3 text-sm text-error">{selfScore.error.message}</p>}
      <Button className="mt-6" onClick={onRestart}>
        Пройти ещё раз
      </Button>
    </div>
  )
}
