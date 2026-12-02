import { Link } from 'react-router'
import { ArrowRight, BookOpen, CalendarDays, FileQuestion, PlayCircle } from 'lucide-react'
import { useCourse, useCourses, useMe, useProgress, type CourseSummary } from '../api.ts'
import { examDateLabel } from '../components/CourseLayout.tsx'
import { Card, Chip, EmptyState, ErrorState, Loading, ProgressBar } from '../components/ui.tsx'

export function Dashboard() {
  const courses = useCourses()
  const me = useMe()

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-semibold leading-tight text-navy sm:text-[30px]">Подготовка к финальным экзаменам</h1>
      <p className="mt-2 max-w-2xl text-[15px] text-muted sm:text-base">
        Roadmap по каждому предмету, короткие уроки, практика и симулятор экзамена. Регистрация не нужна — прогресс сохраняется на этом
        устройстве.
      </p>

      {me.data?.lastVisited && <ContinueCard {...me.data.lastVisited} />}

      <h2 className="mb-3 mt-8 text-lg font-semibold">Курсы</h2>
      {courses.isPending ? (
        <Loading />
      ) : courses.isError ? (
        <ErrorState error={courses.error} retry={() => courses.refetch()} />
      ) : courses.data.length === 0 ? (
        <EmptyState title="Курсов пока нет">
          Первый курс добавляется по инструкции <code>docs/FIRST_COURSE_GUIDE.md</code>: <code>npm run course:new</code>, затем загрузка
          материалов и проверка контента.
        </EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
  const topic = course.data?.topics.find((t) => t.id === topicId)
  if (!course.data || !topic) return null
  return (
    <Link
      to={`/courses/${courseId}/learn/${topicId}`}
      className="group mt-6 flex items-center gap-4 rounded-lg border border-action/20 bg-surface p-4 transition-colors hover:border-action/50 sm:p-5"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-action">
        <PlayCircle size={22} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted">Продолжить · {course.data.shortTitle ?? course.data.title}</span>
        <span className="block truncate font-semibold text-ink">{topic.title}</span>
      </span>
      <ArrowRight size={20} className="shrink-0 text-action transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  )
}

function CourseCard({ course }: { course: CourseSummary }) {
  const progress = useProgress(course.id)
  const r = progress.data?.readiness
  return (
    <Card className="flex flex-col p-5">
      <div className="flex min-h-6 flex-wrap gap-1.5">
        {course.demo && <Chip tone="warning">Демо</Chip>}
        {course.status === 'draft' && <Chip>Черновик курса</Chip>}
      </div>
      <h3 className="mt-2 text-lg font-semibold leading-snug">
        <Link to={`/courses/${course.id}`} className="hover:text-action">
          {course.title}
        </Link>
      </h3>
      <p className="mt-1.5 line-clamp-3 text-[15px] text-muted">{course.description}</p>
      <ul className="mt-4 space-y-1.5 text-sm text-muted">
        <li className="flex items-center gap-2">
          <CalendarDays size={15} aria-hidden /> {examDateLabel(course.exam)}
        </li>
        <li className="flex items-center gap-2">
          <BookOpen size={15} aria-hidden /> {course.topicsCount} тем · {course.termsCount} терминов
        </li>
        <li className="flex items-center gap-2">
          <FileQuestion size={15} aria-hidden /> {course.questionsCount} вопросов для практики
        </li>
      </ul>
      <div className="mt-auto pt-5">
        <div className="mb-1.5 flex justify-between text-sm">
          <span className="text-muted">Готовность</span>
          <span className="font-semibold">{r == null ? '—' : `${Math.round(r * 100)}%`}</span>
        </div>
        <ProgressBar value={r ?? 0} label="Готовность к экзамену" />
        <Link to={`/courses/${course.id}`} className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-medium text-action hover:underline">
          Открыть курс <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </Card>
  )
}
