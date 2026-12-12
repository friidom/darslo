import { Link } from 'react-router'
import { AlertTriangle } from 'lucide-react'
import type { AttemptResults } from '../api.ts'
import { Card, cx } from './ui.tsx'
import { count, tr } from '../i18n.ts'

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ','))

function Bar({ value }: { value: number }) {
  const tone = value >= 0.85 ? 'bg-success' : value >= 0.6 ? 'bg-action' : 'bg-warning'
  return (
    <div className="h-2 overflow-hidden rounded-full bg-divider" aria-hidden>
      <div className={cx('h-full rounded-full', tone)} style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  )
}

/** Итоги практики или симулятора: общий балл, секции, темы, что повторить. */
export function ResultsSummary({ r }: { r: AttemptResults }) {
  const weak = new Set(r.weakTopics)
  return (
    <div className="space-y-4">
      {r.contentChanged && (
        <p className="flex items-start gap-2 rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-sm">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warning" aria-hidden />
          {tr('Контент курса обновился после этой попытки — часть вопросов могла измениться.')}
        </p>
      )}
      <Card className="flex flex-wrap items-end gap-x-8 gap-y-3 p-5">
        <div>
          <p className="text-sm text-muted">{tr('Результат')}</p>
          <p className="text-[36px] font-semibold leading-none text-navy">
            {fmt(r.score)}
            <span className="text-xl text-muted"> / {r.maxScore}</span>
          </p>
        </div>
        <p className="pb-1 text-2xl font-semibold text-ink">{pct(r.score, r.maxScore)}%</p>
        <div className="basis-full text-sm text-muted sm:basis-auto sm:pb-1.5">
          {r.unanswered > 0 && <span className="mr-3">{tr('Без ответа: {n}', { n: r.unanswered })}</span>}
          {r.ungraded > 0 && <span className="text-warning">{tr('Ждут самооценки: {n}', { n: r.ungraded })}</span>}
        </div>
      </Card>

      {r.sections && r.sections.length > 0 && (
        <Card className="overflow-hidden">
          <p className="border-b border-divider px-5 py-3 font-semibold">{tr('По частям экзамена')}</p>
          <ul className="divide-y divide-divider">
            {r.sections.map((s) => (
              <li key={s.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-3">
                <span className="text-[15px]">{s.title}</span>
                <span className="text-sm font-medium">
                  {fmt(s.score)} / {s.max}
                  {s.scaled != null && <span className="ml-2 text-muted">≈ {tr('{a} из {b}', { a: fmt(s.scaled), b: count(s.points ?? 0, 'point') })}</span>}
                </span>
                <div className="col-span-2">
                  <Bar value={s.max ? s.score / s.max : 0} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="overflow-hidden">
        <p className="border-b border-divider px-5 py-3 font-semibold">{tr('По темам')}</p>
        <ul className="divide-y divide-divider">
          {r.byTopic.map((t) => (
            <li key={t.topicId} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-3">
              <Link to={`/courses/${r.courseId}/learn/${t.topicId}`} className="text-[15px] text-ink hover:text-action">
                {t.title}
                {weak.has(t.topicId) && <span className="ml-2 text-xs font-medium text-warning">{tr('повторить')}</span>}
              </Link>
              <span className="text-sm font-medium">
                {fmt(t.score)} / {t.max}
              </span>
              <div className="col-span-2">
                <Bar value={t.max ? t.score / t.max : 0} />
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
