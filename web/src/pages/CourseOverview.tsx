import { Link } from 'react-router'
import { ChevronRight, Clock, Sparkles } from 'lucide-react'
import { useProgress, type TopicSummary } from '../api.ts'
import { useCourseCtx } from '../components/CourseLayout.tsx'
import { ButtonLink, Card, ExamStatusChip, MasteryIcon, MasteryLegend, ProgressBar } from '../components/ui.tsx'
import { count, tr } from '../i18n.ts'

export function CourseOverview() {
  const { course } = useCourseCtx()
  const progress = useProgress(course.id).data
  const byId = new Map(course.topics.map((t) => [t.id, t]))
  const units = course.units.map((u) => ({ ...u, items: u.topics.map((id) => byId.get(id)).filter((t): t is TopicSummary => Boolean(t)) }))
  const orphan = course.topics.filter((t) => !t.unitId)
  if (orphan.length) units.push({ id: '_none', title: tr('Без раздела'), topics: [], items: orphan })

  const next = course.topics.find((t) => !progress?.topics[t.id]?.read) ?? course.topics[0]
  const r = progress?.readiness ?? null
  const weak = (progress?.weakTopics ?? []).map((id) => byId.get(id)).filter(Boolean) as TopicSummary[]

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <aside className="space-y-4 lg:sticky lg:top-20 lg:order-2">
        <Card className="p-5">
          <p className="text-sm font-medium text-muted">{tr('Готовность к экзамену')}</p>
          <p className="mt-1 text-[32px] font-semibold leading-none text-navy">{r == null ? '—' : `${Math.round(r * 100)}%`}</p>
          <div className="mt-3">
            <ProgressBar value={r ?? 0} label={tr('Готовность к экзамену')} />
          </div>
          <p className="mt-3 text-sm text-muted">
            {r == null
              ? tr('Появится, когда хотя бы одна тема будет подтверждена официальным источником как экзаменационная.')
              : tr('Доля подтверждённых тем экзамена ({n}) на уровне «Уверенно» и выше.', { n: progress?.confirmedTopics ?? 0 })}
          </p>
          {next && (
            <div className="mt-4 border-t border-divider pt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">{tr('Следующая тема')}</p>
              <p className="mt-1 font-medium leading-snug">{next.title}</p>
              <ButtonLink to={`learn/${next.id}`} className="mt-3 w-full">
                {progress?.topics[next.id]?.read ? tr('Повторить') : tr('Продолжить')}
              </ButtonLink>
            </div>
          )}
        </Card>

        {weak.length > 0 && (
          <Card className="p-5">
            <p className="text-sm font-semibold">{tr('Стоит повторить')}</p>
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
            <summary className="cursor-pointer text-action">{tr('Как считается освоение?')}</summary>
            <p className="mt-1 max-w-sm text-xs leading-relaxed">
              {tr('«Уверенно» — от 4 ответов со средним ≥ 70% по последним десяти. «Освоено» — от 6 ответов со средним ≥ 85%. «Изучено» — урок прочитан или есть ответы.')}
            </p>
          </details>
        </div>
        {units.map((u, i) => (
          <Card key={u.id} className="overflow-hidden">
            <div className="flex items-baseline justify-between gap-3 border-b border-divider px-4 py-3.5 sm:px-5">
              <h2 className="flex items-baseline gap-2.5 font-semibold text-navy">
                <span className="unit-num" title={tr('Раздел {n}', { n: i + 1 })}>
                  {i + 1}
                </span>
                {u.title}
              </h2>
              <span className="flex shrink-0 gap-1" aria-hidden>
                {u.items.map((t) => (
                  <MasteryIcon key={t.id} mastery={progress?.topics[t.id]?.mastery ?? 'not_started'} size={12} />
                ))}
              </span>
            </div>
            <ul className="roadmap-list divide-y divide-divider">
              {u.items.map((t) => (
                <li key={t.id}>
                  <Link to={`learn/${t.id}`} className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-canvas sm:px-5">
                    <span className="roadmap-dot">
                      <MasteryIcon mastery={progress?.topics[t.id]?.mastery ?? 'not_started'} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium leading-snug group-hover:text-action">{t.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                        <ExamStatusChip status={t.examStatus} />
                        {t.estMinutes && (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} aria-hidden /> {tr('{n} мин', { n: t.estMinutes })}
                          </span>
                        )}
                        {t.questionsCount > 0 && <span>· {count(t.questionsCount, 'question')}</span>}
                      </span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-muted group-hover:text-action" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            {u.items.length === 0 && <p className="px-4 py-3.5 text-sm text-muted sm:px-5">{tr('Уроки появятся, когда будут доступны файлы лекций.')}</p>}
          </Card>
        ))}
      </div>
    </div>
  )
}
