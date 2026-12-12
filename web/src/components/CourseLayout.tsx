import { Link, NavLink, Outlet, useOutletContext, useParams } from 'react-router'
import { BookA, CalendarDays, ChevronLeft, FolderOpen, Map, NotebookPen, PencilLine, Timer } from 'lucide-react'
import { useCourse, type CourseDetail, type CourseSummary } from '../api.ts'
import { CourseMark, DemoBanner, ErrorState, Loading, courseTone, cx } from './ui.tsx'
import { tr } from '../i18n.ts'

const TABS = [
  { to: '', label: 'Roadmap', icon: Map, end: true },
  { to: 'practice', get label() { return tr('Практика') }, icon: PencilLine },
  { to: 'exam', get label() { return tr('Экзамен') }, icon: Timer },
  { to: 'glossary', get label() { return tr('Глоссарий') }, icon: BookA },
  { to: 'materials', get label() { return tr('Материалы') }, icon: FolderOpen },
  { to: 'notes', get label() { return tr('Заметки') }, icon: NotebookPen },
]

export const useCourseCtx = () => useOutletContext<{ course: CourseDetail }>()

export function examDateLabel(exam: CourseSummary['exam']) {
  if (!exam.date) return tr('Дата экзамена не подтверждена')
  const d = new Date(exam.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
  return exam.dateStatus === 'confirmed' ? tr('Экзамен {d}', { d }) : tr('Экзамен {d} — не подтверждено', { d })
}

export function CourseLayout() {
  const { courseId = '' } = useParams()
  const q = useCourse(courseId)
  if (q.isPending) return <Loading />
  if (q.isError) return <ErrorState error={q.error} retry={() => q.refetch()} />
  const course = q.data

  return (
    <div className="pb-24 sm:pb-10" style={courseTone(course.id, course.demo)}>
      <div className="course-header border-b border-divider">
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
            <ChevronLeft size={16} aria-hidden /> {tr('Курсы')}
          </Link>
          <div className="mt-2 flex items-center gap-3.5">
            <CourseMark title={course.title} size="lg" />
            <div className="min-w-0">
              <h1 className="text-[22px] font-semibold leading-tight tracking-tight text-navy sm:text-[28px]">{course.title}</h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <CalendarDays size={15} aria-hidden />
                {examDateLabel(course.exam)}
              </p>
            </div>
          </div>
          {course.demo && (
            <div className="mt-4">
              <DemoBanner />
            </div>
          )}
          {/* Вкладки: на десктопе — под заголовком, на мобильном — нижняя панель */}
          <nav aria-label={tr('Разделы курса')} className="-mb-px mt-4 hidden gap-1 sm:flex">
            {TABS.map((t) => (
              <NavLink
                key={t.to}
                to={t.to}
                end={t.end}
                className={({ isActive }) =>
                  cx(
                    'flex items-center gap-2 border-b-2 px-3 py-3 text-[15px] font-medium transition-colors',
                    isActive ? 'border-action text-navy' : 'border-transparent text-muted hover:text-ink',
                  )
                }
              >
                <t.icon size={17} aria-hidden />
                {t.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Outlet context={{ course }} />
      </div>

      <nav
        aria-label={tr('Разделы курса')}
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-divider bg-surface pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              cx('flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium tracking-tight', isActive ? 'text-action' : 'text-muted')
            }
          >
            <t.icon size={20} aria-hidden />
            {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
