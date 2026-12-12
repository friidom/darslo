import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { BookA, Layers, Search } from 'lucide-react'
import { useGlossary } from '../api.ts'
import { useCourseCtx } from '../components/CourseLayout.tsx'
import { Md } from '../components/Md.tsx'
import { Card, EmptyState, ErrorState, Loading, PageTitle, cx } from '../components/ui.tsx'
import { LANGS, count, getLang, tr, type Lang } from '../i18n.ts'

const NAME = Object.fromEntries(LANGS.map((l) => [l.id, l.name])) as Record<Lang, string>
const norm = (s: string) => s.toLowerCase().replace(/\u0451/g, '\u0435')

export function Glossary() {
  const { course } = useCourseCtx()
  const q = useGlossary(course.id)
  const [search, setSearch] = useState('')
  const { hash } = useLocation()
  const target = decodeURIComponent(hash.slice(1))

  useEffect(() => {
    if (q.data && target) document.getElementById(target)?.scrollIntoView({ block: 'center' })
  }, [q.data, target])

  if (q.isPending) return <Loading />
  if (q.isError) return <ErrorState error={q.error} retry={() => q.refetch()} />

  const s = norm(search.trim())
  const terms = s
    ? q.data.filter((t) => norm([t.term, t.definition, ...Object.values(t.translations)].join(' ')).includes(s))
    : q.data

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle sub={tr('Термины курса с определениями и переводами.')}>{tr('Глоссарий')}</PageTitle>
      {q.data.length === 0 ? (
        <EmptyState title={tr('Терминов пока нет')} icon={<BookA size={20} aria-hidden />}>
          {tr('Термины добавляются в glossary.yaml курса вместе с уроками.')}
        </EmptyState>
      ) : (
        <>
          <label className="relative block">
            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-control" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tr('Поиск по термину, определению или переводу')}
              aria-label={tr('Поиск по глоссарию')}
              className="min-h-12 w-full rounded-lg border border-divider bg-surface pl-11 pr-4 text-[16px] outline-none focus:border-action"
            />
          </label>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted" aria-live="polite">
              {s ? tr('Найдено: {n}', { n: terms.length }) : count(terms.length, 'term')}
            </p>
            <Link to={`/lab?tool=terms&course=${course.id}`} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-action hover:bg-accent/50">
              <Layers size={16} aria-hidden /> {tr('Тренировать термины')}
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {terms.map((t) => (
              <Card key={t.slug} id={t.slug} className={cx('scroll-mt-24 p-4 sm:p-5', target === t.slug && 'border-action ring-2 ring-action/20')}>
                <div className="flex flex-wrap items-baseline gap-2">
                  <h2 className="text-[17px] font-semibold text-navy">{t.term}</h2>
                </div>
                <Md className="mt-1 text-[15px] leading-relaxed">{t.definition}</Md>
                {Object.entries(t.translations).some(([, v]) => v) && (
                  <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-divider pt-3 text-sm">
                    {(Object.entries(t.translations) as [Lang, string | undefined][])
                      .filter(([, v]) => v)
                      .sort(([a]) => (a === getLang() ? -1 : 0))
                      .map(([lang, v]) => (
                        <div key={lang} className="flex gap-1.5">
                          <dt className="text-muted">{NAME[lang]}:</dt>
                          <dd className="font-medium">{v}</dd>
                        </div>
                      ))}
                  </dl>
                )}
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
