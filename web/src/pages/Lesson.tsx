import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronLeft, CirclePlay, Clock, Compass, ExternalLink, FileText, GraduationCap, ListTree, MousePointerClick, Newspaper, NotebookPen, PanelLeftClose, PanelLeftOpen, ScrollText, Sparkles } from 'lucide-react'
import { post, useCourse, useNotes, useProgress, useTopic } from '../api.ts'
import { LessonBody } from '../components/Markdown.tsx'
import { LessonNotes } from '../components/Notes.tsx'
import { ReportDialog } from '../components/ReportDialog.tsx'
import { BoardButton } from '../components/Board.tsx'
import { Button, Card, DemoBanner, ErrorState, ExamStatusChip, Loading, MasteryIcon, courseTone, cx } from '../components/ui.tsx'
import { getLang, tr } from '../i18n.ts'
import { Md } from '../components/Md.tsx'

const LOCATOR = { get page() { return tr('с.') }, get slide() { return tr('слайд') }, get section() { return tr('раздел') }, get file() { return '' }, get image() { return '' } } as Record<string, string>

const RESOURCE = {
  video: { icon: CirclePlay, get label() { return tr('Видео') }, box: 'bg-error-soft text-error' },
  article: { icon: Newspaper, get label() { return tr('Статья') }, box: 'bg-accent text-navy' },
  course: { icon: GraduationCap, get label() { return tr('Курс') }, box: 'bg-success-soft text-success' },
  interactive: { icon: MousePointerClick, get label() { return tr('Интерактив') }, box: 'bg-warning-soft text-warning' },
}
const NAV_KEY = 'darslo:lesson-nav'
const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')

export function Lesson() {
  const { courseId = '', topicId = '' } = useParams()
  const qc = useQueryClient()
  const topic = useTopic(courseId, topicId)
  const course = useCourse(courseId)
  const progress = useProgress(courseId)
  const notes = useNotes(courseId)
  const [notesOpen, setNotesOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(() => localStorage.getItem(NAV_KEY) !== 'closed')
  const toggleNav = useCallback(() => {
    setNavOpen((o) => {
      localStorage.setItem(NAV_KEY, o ? 'closed' : 'open')
      return !o
    })
  }, [])

  // «[» — скрыть/показать меню, как в редакторах кода
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '[' || e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement).closest('input, textarea, [contenteditable]')) return
      toggleNav()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [toggleNav])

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
    <div
      className="lesson-layout mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:grid lg:gap-8 xl:gap-10"
      data-nav={navOpen ? 'open' : 'closed'}
      style={courseTone(courseId, d.course.demo)}
    >
      <div className="reading-progress" aria-hidden />
      {/* Дерево тем (десктоп): сворачивается в узкую полоску, состояние запоминается */}
      <aside className="hidden lg:block">
        <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto overflow-x-hidden py-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            {navOpen && (
              <Link to={`/courses/${courseId}`} className="flex items-center gap-1 rounded-md px-2 py-1.5 text-sm font-medium text-muted hover:text-ink">
                <ChevronLeft size={16} aria-hidden /> Roadmap
              </Link>
            )}
            <button
              type="button"
              onClick={toggleNav}
              aria-expanded={navOpen}
              aria-controls="lesson-nav"
              title={navOpen ? tr('Скрыть меню ( [ )') : tr('Показать меню ( [ )')}
              className="icon-btn"
            >
              {navOpen ? <PanelLeftClose size={18} aria-hidden /> : <PanelLeftOpen size={18} aria-hidden />}
              <span className="sr-only">{navOpen ? tr('Скрыть меню тем') : tr('Показать меню тем')}</span>
            </button>
          </div>
          <nav id="lesson-nav" aria-label={tr('Темы курса')} hidden={!navOpen} className="pr-2">
            {course.data?.units.filter((u) => u.topics.length).map((u) => (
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
                          viewTransition
                          className={({ isActive }) =>
                            cx(
                              'flex items-center gap-2.5 rounded-md px-2 py-2 text-sm leading-snug transition-colors duration-150',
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
          </nav>
        </div>
      </aside>

      <article className="mx-auto w-full max-w-[720px] py-6 sm:py-8">
        <Link to={`/courses/${courseId}`} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink lg:hidden">
          <ChevronLeft size={16} aria-hidden /> {d.course.title}
        </Link>
        {d.unit && <p className="text-sm font-semibold text-(--tone-ink)">{d.unit.title}</p>}
        <h1 className="mt-1 text-[26px] font-semibold leading-tight text-navy sm:text-[32px]">{t.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          <ExamStatusChip status={t.examStatus} />
          {t.estMinutes && (
            <span className="inline-flex items-center gap-1">
              <Clock size={14} aria-hidden /> {tr('{n} мин', { n: t.estMinutes })}
            </span>
          )}
          {d.sources[0] && (
            <span className="inline-flex min-w-0 items-center gap-1" title={tr('Источник урока')}>
              <FileText size={14} className="shrink-0" aria-hidden />
              <span className="truncate">
                {d.sources[0].title}
                {d.sources[0].pages && ` · ${LOCATOR[d.sources[0].locator] ?? ''} ${d.sources[0].pages}`}
              </span>
            </span>
          )}
        </div>
        {d.course.demo && (
          <div className="mt-5">
            <DemoBanner />
          </div>
        )}
        {(t.summary?.[getLang()] ?? t.summary?.en) && (
          <aside className="mt-6 rounded-xl border border-divider bg-surface px-4 py-3.5 sm:px-5" aria-label={tr('Конспект урока')}>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--tone-ink)">
              <ScrollText size={14} aria-hidden /> {tr('Конспект урока')}
            </p>
            <Md className="mt-1.5 text-[15px] leading-relaxed text-pretty">{(t.summary?.[getLang()] ?? t.summary?.en)!}</Md>
          </aside>
        )}

        <div className="mt-6">
          <LessonBody key={t.id} body={t.body} courseId={courseId} terms={d.terms} checkpoints={d.checkpoints} />
        </div>

        {t.resources.length > 0 && (
          <section aria-labelledby="extra" className="mt-12 overflow-hidden rounded-xl border border-divider bg-surface">
            <div className="flex items-center gap-2 border-b border-divider bg-linear-to-r from-accent to-success-soft px-4 py-3 sm:px-5">
              <Compass size={18} className="text-action" aria-hidden />
              <h2 id="extra" className="text-[15px] font-semibold text-navy">
                {tr('Дополнительно: разобраться глубже')}
              </h2>
            </div>
            <ul className="divide-y divide-divider">
              {t.resources.map((r) => {
                const k = RESOURCE[r.kind]
                return (
                  <li key={r.url}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-canvas sm:px-5">
                      <span className={cx('grid size-10 shrink-0 place-items-center rounded-lg transition-transform group-hover:scale-105', k.box)}>
                        <k.icon size={20} aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium leading-snug group-hover:text-action">{r.title}</span>
                        <span className="block text-sm text-muted">
                          {k.label} · {r.author ?? host(r.url)}
                        </span>
                      </span>
                      <ExternalLink size={16} className="shrink-0 text-control group-hover:text-action" aria-hidden />
                    </a>
                  </li>
                )
              })}
            </ul>
            <p className="border-t border-divider px-4 py-2 text-xs text-muted sm:px-5">
              {tr('Внешние материалы по теме урока — не источник урока.')}
            </p>
          </section>
        )}

        <Card className="mt-6 p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            <FileText size={16} aria-hidden /> {tr('Источники')}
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
              {d.course.demo ? tr('У демо-темы нет источника: это пример интерфейса.') : tr('Источник не указан — тема не может быть опубликована.')}
            </p>
          )}
        </Card>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Button variant={read ? 'secondary' : 'primary'} onClick={() => mark.mutate(!read)} disabled={mark.isPending}>
            <CheckCircle2 size={18} aria-hidden /> {read ? tr('Изучено') : tr('Отметить как изученное')}
          </Button>
          <ReportDialog courseId={courseId} targetType="topic" targetId={t.id} label={tr('Тема: {t}', { t: t.title })} />
        </div>
        <BoardButton key={t.id} id={`${courseId}/${t.id}`} title={t.title} />

        <nav aria-label={tr('Соседние темы')} className="mt-8 grid gap-3 border-t border-divider pt-6 sm:grid-cols-2">
          {d.prev ? (
            <Link to={`/courses/${courseId}/learn/${d.prev.id}`} viewTransition className="group rounded-lg border border-divider bg-surface p-4 hover:border-action/40">
              <span className="flex items-center gap-1 text-sm text-muted">
                <ArrowLeft size={15} aria-hidden /> {tr('Назад')}
              </span>
              <span className="mt-0.5 block font-medium group-hover:text-action">{d.prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {d.next && (
            <Link
              to={`/courses/${courseId}/learn/${d.next.id}`}
              viewTransition
              className="group rounded-lg border border-divider bg-surface p-4 text-right hover:border-action/40"
            >
              <span className="flex items-center justify-end gap-1 text-sm text-muted">
                {tr('Дальше')} <ArrowRight size={15} aria-hidden />
              </span>
              <span className="mt-0.5 block font-medium group-hover:text-action">{d.next.title}</span>
            </Link>
          )}
        </nav>
      </article>

      <aside className="hidden xl:block">
        <div className="sticky top-14 space-y-6 py-8">
          <button type="button" className="notes-rail-btn" onClick={() => setNotesOpen(true)} aria-controls="notes-panel" aria-expanded={notesOpen}>
            <NotebookPen size={17} aria-hidden />
            {tr('Мои заметки')}
            <span className="ml-auto tabular-nums text-muted">{notes.data?.filter((n) => n.topicId === t.id).length || ''}</span>
          </button>
          <Toc topicId={t.id} />
        </div>
      </aside>

      <LessonNotes courseId={courseId} topicId={t.id} open={notesOpen} setOpen={setNotesOpen} />
    </div>
  )
}

/** «На этой странице»: заголовки ## урока, подсветка текущего раздела при прокрутке. */
function Toc({ topicId }: { topicId: string }) {
  const [items, setItems] = useState<{ id: string; text: string }[]>([])
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const hs = [...document.querySelectorAll<HTMLHeadingElement>('.lesson > h2, .lesson > section > h2')]
    hs.forEach((h, i) => (h.id ||= `s-${i + 1}`))
    setItems(hs.map((h) => ({ id: h.id, text: h.textContent ?? '' })))
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const above = hs.filter((h) => h.getBoundingClientRect().top < 140)
        setActive(above.at(-1)?.id ?? hs[0]?.id ?? null)
      })
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onScroll)
    }
  }, [topicId])

  if (items.length < 2) return null
  return (
    <nav aria-label={tr('На этой странице')} className="text-sm">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
        <ListTree size={14} aria-hidden /> {tr('На этой странице')}
      </p>
      <ul className="toc border-l border-divider">
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} aria-current={active === it.id ? 'location' : undefined} className="toc-link">
              {it.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
