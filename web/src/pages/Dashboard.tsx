import { Link } from 'react-router'
import { ArrowRight, BookOpen, CalendarDays, FileQuestion, Footprints, PencilLine, Timer } from 'lucide-react'
import { useCourse, useCourses, useMe, useProgress, type CourseSummary } from '../api.ts'
import { examDateLabel } from '../components/CourseLayout.tsx'
import { CourseMark, EmptyState, ErrorState, Loading, ProgressBar, courseTone } from '../components/ui.tsx'
import { count, tr } from '../i18n.ts'

const PATH = [
  { icon: Footprints, get title() { return tr('Уроки по шагам') }, get text() { return tr('Короткие темы, схемы и анимации, которые разбирают механику по шагам') } },
  { icon: PencilLine, get title() { return tr('Чекпоинты и практика') }, get text() { return tr('Вопросы прямо в уроке и тренировка слабых тем') } },
  { icon: Timer, get title() { return tr('Пробный экзамен') }, get text() { return tr('Симулятор на таймере с разбором ответов') } },
]

export function Dashboard() {
  const courses = useCourses()
  const me = useMe()

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-navy sm:text-[34px]">{tr('Подготовка к финальным экзаменам')}</h1>
      <p className="mt-2 max-w-2xl text-[15px] text-muted sm:text-base">
        {tr('Roadmap по каждому предмету, короткие уроки, практика и симулятор экзамена. Регистрация не нужна — прогресс сохраняется на этом устройстве.')}
      </p>

      <ol className="mt-6 hidden gap-3 sm:grid sm:grid-cols-3">
        {PATH.map((p, i) => (
          <li key={p.title} className="flex gap-3 rounded-xl border border-divider bg-surface/70 p-3.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-navy">
              <p.icon size={18} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-navy">
                <span className="tabular-nums text-control">{i + 1}.</span> {p.title}
              </span>
              <span className="mt-0.5 block text-[13px] leading-snug text-muted">{p.text}</span>
            </span>
          </li>
        ))}
      </ol>

      {me.data?.lastVisited && <ContinueCard {...me.data.lastVisited} />}

      <h2 className="mb-3 mt-9 text-lg font-semibold text-navy">{tr('Курсы')}</h2>
      {courses.isPending ? (
        <Loading />
      ) : courses.isError ? (
        <ErrorState error={courses.error} retry={() => courses.refetch()} />
      ) : courses.data.length === 0 ? (
        <EmptyState title={tr('Курсов пока нет')}>
          {tr('Первый курс добавляется по инструкции')} <code>docs/FIRST_COURSE_GUIDE.md</code>.
        </EmptyState>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.data.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      )}
    </div>
  )
}

function ContinueCard({ courseId, topicId }: { courseId: string; topicId: string }) {
  const course = useCourse(courseId)
  const topics = course.data?.topics ?? []
  const idx = topics.findIndex((t) => t.id === topicId)
  const topic = topics[idx]
  if (!course.data || !topic) return null
  const name = course.data.shortTitle ?? course.data.title
  return (
    <Link to={`/courses/${courseId}/learn/${topicId}`} className="continue-card group mt-6" style={courseTone(courseId, course.data.demo)}>
      <CourseMark title={course.data.title} />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold uppercase tracking-wide text-(--tone-ink)">{tr('Продолжить')} · {name}</span>
        <span className="mt-0.5 line-clamp-2 text-[17px] font-semibold leading-snug text-navy">{topic.title}</span>
        <span className="block text-sm tabular-nums text-muted">
          {tr('Тема {i} из {n}', { i: idx + 1, n: topics.length })}
          {topic.estMinutes ? ` · ${tr('{n} мин', { n: topic.estMinutes })}` : ''}
        </span>
      </span>
      <span className="continue-card__go">
        <span className="hidden sm:inline">{tr('Продолжить')}</span>
        <ArrowRight size={18} aria-hidden />
      </span>
    </Link>
  )
}

function CourseCard({ course }: { course: CourseSummary }) {
  const progress = useProgress(course.id)
  const r = progress.data?.readiness
  return (
    <article className="course-card group" style={courseTone(course.id, course.demo)}>
      <div className="course-cover">
        <CourseMark title={course.title} className="course-mark--glass" />
        <span className="ml-auto flex flex-wrap justify-end gap-1.5">
          {course.demo && <span className="cover-chip">{tr('Демо')}</span>}
                  </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold leading-snug text-navy">
          <Link to={`/courses/${course.id}`} className="stretched-link">
            {course.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-3 text-[15px] text-muted">{course.description}</p>
        <ul className="mt-4 space-y-1.5 text-sm text-muted">
          <li className="flex items-center gap-2">
            <CalendarDays size={15} aria-hidden /> {examDateLabel(course.exam)}
          </li>
          <li className="flex items-center gap-2">
            <BookOpen size={15} aria-hidden /> {count(course.topicsCount, 'topic')} · {count(course.termsCount, 'term')}
          </li>
          <li className="flex items-center gap-2">
            <FileQuestion size={15} aria-hidden /> {tr('{n} для практики', { n: count(course.questionsCount, 'question') })}
          </li>
        </ul>
        <div className="mt-auto pt-5">
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-muted">{tr('Готовность')}</span>
            <span className="font-semibold tabular-nums">{r == null ? '—' : `${Math.round(r * 100)}%`}</span>
          </div>
          <ProgressBar value={r ?? 0} label={tr('Готовность к экзамену')} tone />
          <span className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-medium text-(--tone-ink)">
            {tr('Открыть курс')} <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  )
}
