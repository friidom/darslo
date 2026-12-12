import { useSearchParams } from 'react-router'
import { BookA, Database, PenLine, Workflow } from 'lucide-react'
import { ALGO_MODES, AlgoLab } from '../components/AlgoLab.tsx'
import { Board } from '../components/Board.tsx'
import { TermTrainer, type TrainerMode } from '../components/TermTrainer.tsx'
import { SqlLab } from '../components/SqlLab.tsx'
import { Card, PageTitle, cx } from '../components/ui.tsx'
import { tr } from '../i18n.ts'

/** Лаборатория: инструменты для самостоятельной работы. Состояние вкладок — в URL, чтобы ссылкой можно было поделиться. */
export function Lab() {
  const [params, setParams] = useSearchParams()
  const TOOLS = [
    { id: 'board', icon: PenLine, title: tr('Доска'), text: tr('Схемы и задачи от руки') },
    { id: 'terms', icon: BookA, title: tr('Тренажёр терминов'), text: tr('Карточки, проверка, поиск по всем курсам') },
    { id: 'algo', icon: Workflow, title: tr('Песочницы алгоритмов'), text: tr('Сортировки, графы, RB-дерево, CPU и память') },
    { id: 'sql', icon: Database, title: tr('SQL-песочница'), text: tr('Запросы к учебной базе прямо в браузере') },
  ]
  const tool = TOOLS.find((t) => t.id === params.get('tool'))?.id ?? 'board'
  const mode = (['cards', 'type', 'search'] as const).find((m) => m === params.get('mode')) ?? 'cards'
  const algo = ALGO_MODES.find((m) => m === params.get('algo')) ?? 'sort'
  const update = (p: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(p)) {
          if (v == null) next.delete(k)
          else next.set(k, v)
        }
        return next
      },
      { replace: true },
    )

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <PageTitle sub={tr('Инструменты для самостоятельной работы — всё сохраняется в этом браузере.')}>{tr('Лаборатория')}</PageTitle>
      <div role="tablist" aria-label={tr('Инструменты')} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tool === t.id}
            onClick={() => update({ tool: t.id })}
            className={cx(
              'flex items-center gap-3 rounded-xl border p-3 text-left transition-colors',
              tool === t.id ? 'border-action bg-accent/60' : 'border-divider bg-surface hover:border-action/40',
            )}
          >
            <span className={cx('grid size-10 shrink-0 place-items-center rounded-lg', tool === t.id ? 'bg-action text-white' : 'bg-canvas text-navy')}>
              <t.icon size={20} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold text-navy">{t.title}</span>
              <span className="block truncate text-[13px] text-muted">{t.text}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tool === 'board' && (
          <Card className="overflow-hidden">
            <Board id="lab" className="h-[calc(100dvh-17rem)] min-h-[440px]" />
          </Card>
        )}
        {tool === 'terms' && (
          <TermTrainer
            course={params.get('course')}
            mode={mode as TrainerMode}
            onChange={(p) => update({ ...('course' in p ? { course: p.course ?? null } : {}), ...(p.mode ? { mode: p.mode } : {}) })}
          />
        )}
        {tool === 'algo' && <AlgoLab mode={algo} onMode={(m) => update({ algo: m })} />}
        {tool === 'sql' && <SqlLab />}
      </div>
    </div>
  )
}
