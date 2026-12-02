import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { PencilLine } from 'lucide-react'
import type { PublicQuestion } from '@darslo/shared'
import { post, useProgress, type AttemptResults, type AttemptStart, type Feedback } from '../api.ts'
import { useCourseCtx } from '../components/CourseLayout.tsx'
import { isAnswered, QuestionView, toResponse, type Draft } from '../components/QuestionView.tsx'
import { ResultsSummary } from '../components/Results.tsx'
import { Button, Card, Chip, EmptyState, PageTitle, ProgressBar, cx } from '../components/ui.tsx'

const COUNTS = [5, 10, 20]

export function Practice() {
  const { course } = useCourseCtx()
  const qc = useQueryClient()
  const weak = new Set(useProgress(course.id).data?.weakTopics ?? [])
  const topics = course.topics.filter((t) => t.questionsCount > 0)

  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [count, setCount] = useState(10)
  const [attempt, setAttempt] = useState<AttemptStart | null>(null)
  const [i, setI] = useState(0)
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [feedback, setFeedback] = useState<Record<string, Feedback>>({})
  const [results, setResults] = useState<AttemptResults | null>(null)

  const start = useMutation({
    mutationFn: () => post<AttemptStart>('/attempts', { courseId: course.id, mode: 'practice', topicIds: [...picked], count }),
    onSuccess: (a) => {
      setAttempt(a)
      setI(0)
      setDrafts({})
      setFeedback({})
      setResults(null)
    },
  })
  const answer = useMutation({
    mutationFn: ({ q, selfScore }: { q: PublicQuestion; selfScore?: 0 | 0.5 | 1 }) =>
      post<Feedback>(`/attempts/${attempt!.id}/answers`, { questionId: q.id, response: toResponse(q, drafts[q.id], selfScore) }),
    onSuccess: (f, { q }) => setFeedback((x) => ({ ...x, [q.id]: f })),
  })
  const finish = useMutation({
    mutationFn: () => post<AttemptResults>(`/attempts/${attempt!.id}/finish`),
    onSuccess: (r) => {
      setResults(r)
      qc.invalidateQueries({ queryKey: ['progress', course.id] })
    },
  })

  if (!topics.length)
    return (
      <EmptyState title="Вопросов для практики пока нет" icon={<PencilLine size={20} aria-hidden />}>
        Вопросы появятся после того, как команда подготовит и проверит их по материалам курса.
      </EmptyState>
    )

  /* ---------- Итоги ---------- */
  if (attempt && results)
    return (
      <div className="mx-auto max-w-3xl">
        <PageTitle sub="Ответы засчитаны в прогресс тем.">Практика завершена</PageTitle>
        <ResultsSummary r={results} />
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={() => start.mutate()} disabled={start.isPending}>
            Ещё раз
          </Button>
          <Button variant="secondary" onClick={() => setAttempt(null)}>
            Выбрать темы
          </Button>
        </div>
      </div>
    )

  /* ---------- Вопрос за вопросом ---------- */
  if (attempt) {
    const q = attempt.questions[i]!
    const f = feedback[q.id]
    const last = i === attempt.questions.length - 1
    const next = () => (last ? finish.mutate() : setI(i + 1))
    return (
      <div className="mx-auto max-w-3xl">
        <div className="mb-3 flex items-center justify-between text-sm text-muted">
          <span>
            Вопрос {i + 1} из {attempt.questions.length}
          </span>
          <button type="button" className="rounded-md px-2 py-1 hover:text-ink" onClick={() => finish.mutate()}>
            Завершить
          </button>
        </div>
        <ProgressBar value={(i + (f ? 1 : 0)) / attempt.questions.length} label="Прогресс практики" />
        <Card className="mt-4 p-4 sm:p-6">
          <QuestionView
            key={q.id}
            q={q}
            draft={drafts[q.id] ?? {}}
            onDraft={(d) => setDrafts((x) => ({ ...x, [q.id]: d }))}
            feedback={f}
            onSelfScore={(s) => answer.mutate({ q, selfScore: s })}
            selfScoreBusy={answer.isPending}
          />
          {(answer.isError || finish.isError) && <p className="mt-3 text-sm text-error">{(answer.error ?? finish.error)?.message}</p>}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            {!f ? (
              <>
                <Button variant="ghost" onClick={next}>
                  Пропустить
                </Button>
                <Button onClick={() => answer.mutate({ q })} disabled={!isAnswered(q, drafts[q.id]) || answer.isPending}>
                  {q.type === 'open' ? 'Показать критерии' : 'Проверить'}
                </Button>
              </>
            ) : (
              <Button onClick={next} disabled={finish.isPending}>
                {last ? 'Посмотреть итоги' : 'Дальше'}
              </Button>
            )}
          </div>
        </Card>
      </div>
    )
  }

  /* ---------- Выбор тем ---------- */
  const all = picked.size === 0
  // пустой набор = все темы; сняли последнюю — снова все
  const toggle = (id: string) =>
    setPicked((s) => {
      const n = new Set(s.size ? s : topics.map((t) => t.id))
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n.size === topics.length ? new Set() : n
    })
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle sub="Сразу после ответа — правильный вариант и разбор. Результаты влияют на уровень освоения тем.">Практика</PageTitle>
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">Темы</p>
          <div className="flex gap-1">
            <button type="button" onClick={() => setPicked(new Set())} className={cx('rounded-md px-2.5 py-1.5 text-sm', all ? 'bg-accent font-medium text-navy' : 'text-action hover:bg-accent/50')}>
              Все темы
            </button>
            {weak.size > 0 && (
              <button type="button" onClick={() => setPicked(new Set(weak))} className="rounded-md px-2.5 py-1.5 text-sm text-action hover:bg-accent/50">
                Только слабые
              </button>
            )}
          </div>
        </div>
        <ul className="mt-3 grid gap-1.5">
          {topics.map((t) => (
            <li key={t.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-divider px-3.5 py-2.5 hover:border-action/40">
                <input type="checkbox" className="size-[18px] accent-action" checked={all || picked.has(t.id)} onChange={() => toggle(t.id)} />
                <span className="flex-1 text-[15px]">{t.title}</span>
                {weak.has(t.id) && <Chip tone="warning">слабая</Chip>}
                <span className="text-xs text-muted">{t.questionsCount} вопр.</span>
              </label>
            </li>
          ))}
        </ul>
        <p className="mb-2 mt-5 font-semibold">Сколько вопросов</p>
        <div className="inline-flex rounded-lg border border-divider p-1" role="radiogroup" aria-label="Количество вопросов">
          {COUNTS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={count === c}
              onClick={() => setCount(c)}
              className={cx('min-h-10 min-w-14 rounded-md px-3 text-[15px] font-medium', count === c ? 'bg-action text-white' : 'text-ink hover:bg-canvas')}
            >
              {c}
            </button>
          ))}
        </div>
        {start.isError && <p className="mt-3 text-sm text-error">{start.error.message}</p>}
        <div className="mt-6">
          <Button onClick={() => start.mutate()} disabled={start.isPending} className="w-full sm:w-auto">
            Начать практику
          </Button>
        </div>
      </Card>
    </div>
  )
}
