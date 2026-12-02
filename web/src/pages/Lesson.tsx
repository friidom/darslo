import { useEffect } from 'react'
import { Link, NavLink, useParams } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronLeft, Clock, FileText, Sparkles } from 'lucide-react'
import { post, useCourse, useProgress, useTopic } from '../api.ts'
import { LessonBody } from '../components/Markdown.tsx'
import { ReportDialog } from '../components/ReportDialog.tsx'
import { Button, Card, DemoBanner, ErrorState, ExamStatusChip, Loading, MasteryIcon, ReviewChip, cx } from '../components/ui.tsx'

const LOCATOR = { page: 'с.', slide: 'слайд', section: 'раздел', file: '', image: '' } as Record<string, string>

export function Lesson() {
  const { courseId = '', topicId = '' } = useParams()
  const qc = useQueryClient()
  const topic = useTopic(courseId, topicId)
  const course = useCourse(courseId)
  const progress = useProgress(courseId)

  // визит — для «Продолжить» на главной
  useEffect(() => {
    post(`/courses/${courseId}/topics/${topicId}/progress`, {})
      .then(() => qc.invalidateQueries({ queryKey: ['me'] }))
      .catch(() => {})
  }, [courseId, topicId, qc])

  const read = progress.data?.topics[topicId]?.read ?? false
  const mark = useMutation({
    mutationFn: (value: boolean) => post(`/courses/${courseId}/topics/${topicId}/progress`, { read: value }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['progress', courseId] }),
  })

  if (topic.isPending) return <Loading />
  if (topic.isError) return <ErrorState error={topic.error} retry={() => topic.refetch()} />
  const d = topic.data
  const t = d.topic

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
      {/* Дерево тем (десктоп) */}
      <nav aria-label="Темы курса" className="hidden lg:block">
        <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-8 pr-2">
          <Link to={`/courses/${courseId}`} className="mb-4 flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
            <ChevronLeft size={16} aria-hidden /> Roadmap
          </Link>
          {course.data?.units.map((u) => (
            <div key={u.id} className="mb-5">
              <p className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wide text-muted">{u.title}</p>
              <ul>
                {u.topics.map((id) => {
                  const tt = course.data.topics.find((x) => x.id === id)
                  if (!tt) return null
                  return (
                    <li key={id}>
                      <NavLink
                        to={`/courses/${courseId}/learn/${id}`}
                        className={({ isActive }) =>
                          cx(
                            'flex items-center gap-2.5 rounded-md px-2 py-2 text-sm leading-snug',
                            isActive ? 'bg-accent font-medium text-navy' : 'text-ink hover:bg-surface',
                          )
                        }
                      >
                        <MasteryIcon mastery={progress.data?.topics[id]?.mastery ?? 'not_started'} size={14} />
                        {tt.title}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <article className="mx-auto w-full max-w-[720px] py-6 sm:py-8">
        <Link to={`/courses/${courseId}`} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink lg:hidden">
          <ChevronLeft size={16} aria-hidden /> {d.course.title}
        </Link>
        {d.unit && <p className="text-sm font-medium text-action">{d.unit.title}</p>}
        <h1 className="mt-1 text-[26px] font-semibold leading-tight text-navy sm:text-[32px]">{t.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          <ExamStatusChip status={t.examStatus} />
          <ReviewChip status={t.reviewStatus} />
          {t.estMinutes && (
            <span className="inline-flex items-center gap-1">
              <Clock size={14} aria-hidden /> {t.estMinutes} мин
            </span>
          )}
          {t.origin === 'ai-assisted' && (
            <span className="inline-flex items-center gap-1">
              <Sparkles size={14} aria-hidden /> Подготовлено с AI, проверено человеком
            </span>
          )}
        </div>
        {d.course.demo && (
          <div className="mt-5">
            <DemoBanner />
          </div>
        )}

        <div className="mt-6">
          <LessonBody key={t.id} body={t.body} courseId={courseId} terms={d.terms} checkpoints={d.checkpoints} />
        </div>

        <Card className="mt-10 p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            <FileText size={16} aria-hidden /> Источники
          </p>
          {d.sources.length ? (
            <ul className="mt-2 space-y-1 text-[15px]">
              {d.sources.map((s) => (
                <li key={s.sourceId + (s.pages ?? '')}>
                  {s.title}
                  {s.pages && (
                    <span className="text-muted">
                      {' '}
                      — {LOCATOR[s.locator]} {s.pages}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-muted">
              {d.course.demo ? 'У демо-темы нет источника: это пример интерфейса.' : 'Источник не указан — тема не может быть опубликована.'}
            </p>
          )}
        </Card>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Button variant={read ? 'secondary' : 'primary'} onClick={() => mark.mutate(!read)} disabled={mark.isPending}>
            <CheckCircle2 size={18} aria-hidden /> {read ? 'Изучено' : 'Отметить как изученное'}
          </Button>
          <ReportDialog courseId={courseId} targetType="topic" targetId={t.id} label={`Тема: ${t.title}`} />
        </div>

        <nav aria-label="Соседние темы" className="mt-8 grid gap-3 border-t border-divider pt-6 sm:grid-cols-2">
          {d.prev ? (
            <Link to={`/courses/${courseId}/learn/${d.prev.id}`} className="group rounded-lg border border-divider bg-surface p-4 hover:border-action/40">
              <span className="flex items-center gap-1 text-sm text-muted">
                <ArrowLeft size={15} aria-hidden /> Назад
              </span>
              <span className="mt-0.5 block font-medium group-hover:text-action">{d.prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {d.next && (
            <Link
              to={`/courses/${courseId}/learn/${d.next.id}`}
              className="group rounded-lg border border-divider bg-surface p-4 text-right hover:border-action/40"
            >
              <span className="flex items-center justify-end gap-1 text-sm text-muted">
                Дальше <ArrowRight size={15} aria-hidden />
              </span>
              <span className="mt-0.5 block font-medium group-hover:text-action">{d.next.title}</span>
            </Link>
          )}
        </nav>
      </article>
    </div>
  )
}
