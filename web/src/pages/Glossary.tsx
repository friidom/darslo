import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { BookA, Search } from 'lucide-react'
import { useGlossary } from '../api.ts'
import { useCourseCtx } from '../components/CourseLayout.tsx'
import { Md } from '../components/Md.tsx'
import { Card, EmptyState, ErrorState, Loading, PageTitle, ReviewChip, cx } from '../components/ui.tsx'

const LANG = { ru: 'Русский', uz: 'Oʻzbekcha', en: 'English' } as const
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е')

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
      <PageTitle sub="Термины курса с определениями и переводами.">Глоссарий</PageTitle>
      {q.data.length === 0 ? (
        <EmptyState title="Терминов пока нет" icon={<BookA size={20} aria-hidden />}>
          Термины добавляются в glossary.yaml курса вместе с уроками.
        </EmptyState>
      ) : (
        <>
          <label className="relative block">
            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-control" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по термину, определению или переводу"
              aria-label="Поиск по глоссарию"
              className="min-h-12 w-full rounded-lg border border-divider bg-surface pl-11 pr-4 text-[16px] outline-none focus:border-action"
            />
          </label>
          <p className="mt-2 text-sm text-muted" aria-live="polite">
            {s ? `Найдено: ${terms.length}` : `${terms.length} терминов`}
          </p>
          <div className="mt-3 space-y-3">
            {terms.map((t) => (
              <Card key={t.slug} id={t.slug} className={cx('scroll-mt-24 p-4 sm:p-5', target === t.slug && 'border-action ring-2 ring-action/20')}>
                <div className="flex flex-wrap items-baseline gap-2">
                  <h2 className="text-[17px] font-semibold text-navy">{t.term}</h2>
                  <ReviewChip status={t.reviewStatus} />
                </div>
                <Md className="mt-1 text-[15px] leading-relaxed">{t.definition}</Md>
                {Object.entries(t.translations).some(([, v]) => v) && (
                  <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-divider pt-3 text-sm">
                    {(Object.entries(t.translations) as [keyof typeof LANG, string | undefined][])
                      .filter(([, v]) => v)
                      .map(([lang, v]) => (
                        <div key={lang} className="flex gap-1.5">
                          <dt className="text-muted">{LANG[lang]}:</dt>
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
