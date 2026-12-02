import { Link } from 'react-router'
import { ChevronRight, Clock, Sparkles } from 'lucide-react'
import { useProgress, type TopicSummary } from '../api.ts'
import { useCourseCtx } from '../components/CourseLayout.tsx'
import { ButtonLink, Card, ExamStatusChip, MasteryIcon, MasteryLegend, ProgressBar, ReviewChip } from '../components/ui.tsx'

export function CourseOverview() {
  const { course } = useCourseCtx()
  const progress = useProgress(course.id).data
  const byId = new Map(course.topics.map((t) => [t.id, t]))
  const units = course.units.map((u) => ({ ...u, items: u.topics.map((id) => byId.get(id)).filter((t): t is TopicSummary => Boolean(t)) }))
  const orphan = course.topics.filter((t) => !t.unitId)
  if (orphan.length) units.push({ id: '_none', title: 'Без раздела', topics: [], items: orphan })

  const next = course.topics.find((t) => !progress?.topics[t.id]?.read) ?? course.topics[0]
  const r = progress?.readiness ?? null
  const weak = (progress?.weakTopics ?? []).map((id) => byId.get(id)).filter(Boolean) as TopicSummary[]

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <aside className="space-y-4 lg:sticky lg:top-20 lg:order-2">
        <Card className="p-5">
          <p className="text-sm font-medium text-muted">Готовность к экзамену</p>
          <p className="mt-1 text-[32px] font-semibold leading-none text-navy">{r == null ? '—' : `${Math.round(r * 100)}%`}</p>
          <div className="mt-3">
            <ProgressBar value={r ?? 0} label="Готовность к экзамену" />
          </div>
          <p className="mt-3 text-sm text-muted">
            {r == null
              ? 'Появится, когда хотя бы одна тема будет подтверждена официальным источником как экзаменационная.'
              : `Доля подтверждённых тем экзамена (${progress?.confirmedTopics}) на уровне «Уверенно» и выше.`}
          </p>
          {next && (
            <div className="mt-4 border-t border-divider pt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">Следующая тема</p>
              <p className="mt-1 font-medium leading-snug">{next.title}</p>
              <ButtonLink to={`learn/${next.id}`} className="mt-3 w-full">
                {progress?.topics[next.id]?.read ? 'Повторить' : 'Продолжить'}
              </ButtonLink>
            </div>
          )}
        </Card>

        {weak.length > 0 && (
          <Card className="p-5">
            <p className="text-sm font-semibold">Стоит повторить</p>
            <ul className="mt-2 space-y-1">
              {weak.map((t) => (
                <li key={t.id}>
                  <Link to={`learn/${t.id}`} className="text-[15px] text-action hover:underline">
                    {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}

      </aside>

      <div className="space-y-4 lg:order-1">
        {course.description && <p className="max-w-3xl text-[15px] text-muted sm:text-base">{course.description}</p>}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <MasteryLegend />
          <details className="text-sm text-muted">
            <summary className="cursor-pointer text-action">Как считается освоение?</summary>
            <p className="mt-1 max-w-sm text-xs leading-relaxed">
              «Уверенно» — от 4 ответов со средним ≥ 70% по последним десяти. «Освоено» — от 6 ответов со средним ≥ 85%. «Изучено» —
              урок прочитан или есть ответы.
            </p>
          </details>
        </div>
        {units.map((u, i) => (
          <Card key={u.id} className="overflow-hidden">
            <div className="flex items-baseline justify-between gap-3 border-b border-divider px-4 py-3.5 sm:px-5">
              <h2 className="font-semibold">
                <span className="mr-2 text-sm font-medium text-muted">Раздел {i + 1}</span>
                {u.title}
              </h2>
              <span className="flex shrink-0 gap-1" aria-hidden>
                {u.items.map((t) => (
                  <MasteryIcon key={t.id} mastery={progress?.topics[t.id]?.mastery ?? 'not_started'} size={12} />
                ))}
              </span>
            </div>
            <ul className="divide-y divide-divider">
              {u.items.map((t) => (
                <li key={t.id}>
                  <Link to={`learn/${t.id}`} className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-canvas sm:px-5">
                    <MasteryIcon mastery={progress?.topics[t.id]?.mastery ?? 'not_started'} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium leading-snug group-hover:text-action">{t.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                        <ExamStatusChip status={t.examStatus} />
                        <ReviewChip status={t.reviewStatus} />
                        {t.origin === 'ai-assisted' && (
                          <span className="inline-flex items-center gap-1" title="Черновик подготовлен с помощью AI и проверен человеком">
                            <Sparkles size={12} aria-hidden /> AI + ревью
                          </span>
                        )}
                        {t.estMinutes && (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} aria-hidden /> {t.estMinutes} мин
                          </span>
                        )}
                        {t.questionsCount > 0 && <span>· {t.questionsCount} вопр.</span>}
                      </span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-muted group-hover:text-action" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  )
}
