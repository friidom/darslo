import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Download, NotebookPen, Search } from 'lucide-react'
import { useNotes } from '../api.ts'
import { useCourseCtx } from '../components/CourseLayout.tsx'
import { NoteCard, useNoteActions } from '../components/Notes.tsx'
import { Button, EmptyState, ErrorState, Loading, PageTitle } from '../components/ui.tsx'
import { count, tr } from '../i18n.ts'

const norm = (s: string) => s.toLowerCase().replace(/\u0451/g, '\u0435')

/** Все заметки и выделения курса, по темам в порядке программы. */
export function Notes() {
  const { course } = useCourseCtx()
  const q = useNotes(course.id)
  const { update, remove } = useNoteActions(course.id)
  const [search, setSearch] = useState('')

  const s = norm(search.trim())
  const groups = useMemo(() => {
    const notes = (q.data ?? []).filter((n) => !s || norm(`${n.quote} ${n.text}`).includes(s))
    return course.topics.map((topic) => ({ topic, notes: notes.filter((n) => n.topicId === topic.id) })).filter((g) => g.notes.length)
  }, [q.data, s, course.topics])

  if (q.isPending) return <Loading />
  if (q.isError) return <ErrorState error={q.error} retry={() => q.refetch()} />

  const exportMd = () => {
    const md = [
      `# ${tr('Мои заметки')} — ${course.title}`,
      '',
      ...groups.flatMap(({ topic, notes }) => [
        `## ${topic.title}`,
        '',
        ...notes.flatMap((n) => [...(n.quote ? [`> ${n.quote}`, ''] : []), ...(n.text ? [n.text, ''] : [])]),
      ]),
    ].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }))
    a.download = `darslo-notes-${course.id}.md`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const total = q.data.length
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle sub={tr('Выделения и мысли из уроков — для повторения перед экзаменом. Хранятся для этого браузера.')}>{tr('Мои заметки')}</PageTitle>
      {total === 0 ? (
        <EmptyState title={tr('Заметок пока нет')} icon={<NotebookPen size={20} aria-hidden />}>
          {tr('Откройте урок и выделите важный фрагмент — появятся кнопки «Выделить» и «Заметка».')}
          {course.firstTopicId && (
            <Link to={`/courses/${course.id}/learn/${course.firstTopicId}`} className="mt-3 block font-medium text-action hover:underline">
              {tr('К первому уроку →')}
            </Link>
          )}
        </EmptyState>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <label className="relative min-w-0 flex-1">
              <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-control" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr('Поиск по заметкам')}
                aria-label={tr('Поиск по заметкам')}
                className="min-h-12 w-full rounded-lg border border-divider bg-surface pl-11 pr-4 text-[16px] outline-none focus:border-action"
              />
            </label>
            <Button variant="secondary" className="min-h-12 px-3.5" onClick={exportMd} disabled={!groups.length} title={tr('Скачать заметки в Markdown')}>
              <Download size={17} aria-hidden />
              <span className="hidden sm:inline">{tr('Скачать')}</span> .md
            </Button>
          </div>
          <p className="mt-2 text-sm text-muted" aria-live="polite">
            {s ? tr('Найдено: {n}', { n: groups.reduce((k, g) => k + g.notes.length, 0) }) : `${count(total, 'note')} · ${count(groups.length, 'topic')}`}
          </p>
          <div className="mt-4 space-y-7">
            {groups.map(({ topic, notes }) => (
              <section key={topic.id} aria-labelledby={`t-${topic.id}`}>
                <h2 id={`t-${topic.id}`} className="mb-2.5 text-[17px] font-semibold text-navy text-balance">
                  <Link to={`/courses/${course.id}/learn/${topic.id}`} className="hover:text-action">
                    {topic.title}
                  </Link>
                </h2>
                <ul className="space-y-2.5">
                  {notes.map((n) => (
                    <li key={n.id}>
                      <NoteCard
                        note={n}
                        href={`/courses/${course.id}/learn/${topic.id}#note-${n.id}`}
                        onSave={(text) => update.mutate({ id: n.id, text })}
                        onDelete={() => remove.mutate(n.id)}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
