import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { MAX_ITEMS, SORT_ALGOS, bellmanFord, dijkstra, floyd, isParseError, parseGraph, pathTo, sortSteps, type Graph, type SortAlgo, type SortNote } from '../lab/algo.ts'
import { rbInsertSteps, type RBNode, type RBNote } from '../lab/rbtree.ts'
import { POLICIES, schedule, type Job, type Policy } from '../lab/sched.ts'
import { REPLACE_POLICIES, replace, type ReplacePolicy } from '../lab/paging.ts'
import { StepDiagram } from './Diagram.tsx'
import { Button, Card, cx } from './ui.tsx'
import { tr } from '../i18n.ts'

/** Песочницы алгоритмов: свой ввод, пошаговый показ. Ввод сохраняется в этом браузере. */
export type AlgoMode = 'sort' | 'dijkstra' | 'bellman' | 'floyd' | 'rb' | 'sched' | 'paging'
export const ALGO_MODES: AlgoMode[] = ['sort', 'dijkstra', 'bellman', 'floyd', 'rb', 'sched', 'paging']

function useStored<T>(key: string, init: T) {
  const k = `darslo:lab:${key}`
  const [v, setV] = useState<T>(() => {
    try {
      const s = localStorage.getItem(k)
      return s ? (JSON.parse(s) as T) : init
    } catch {
      return init
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(k, JSON.stringify(v))
    } catch {
      /* без localStorage ввод живёт до перезагрузки */
    }
  }, [k, v])
  return [v, setV] as const
}

const fmt = (x: number) => (x === Infinity ? '∞' : x === -Infinity ? '−∞' : String(x).replace('-', '−'))
const nums = (s: string) =>
  s
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((x) => Number(x.replace('−', '-')))

const field = 'w-full rounded-lg border border-divider bg-surface px-3 py-2 text-[15px] tabular-nums focus:border-action'
const label = 'mb-1 block text-sm font-medium text-navy'

function Chips<T extends string>({ value, options, onChange, name }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; name: string }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={name}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cx(
            'min-h-9 rounded-full border px-3.5 text-sm font-medium transition-colors',
            value === o.id ? 'border-solid bg-solid text-white' : 'border-divider bg-surface text-ink hover:border-action/40',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Problem({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg border border-error/30 bg-error-soft px-3 py-2 text-sm text-error">
      {children}
    </p>
  )
}

/** Листалка по снимкам. Сброс к первому шагу — через key у родителя. */
function Stepper<T>({ steps, children }: { steps: T[]; children: (s: T, i: number) => ReactNode }) {
  const [i, setI] = useState(0)
  const n = steps.length
  const at = Math.min(i, n - 1)
  const go = (to: number) => setI(Math.max(0, Math.min(n - 1, to)))
  return (
    <div
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return
        if (e.key === 'ArrowRight') go(at + 1)
        else if (e.key === 'ArrowLeft') go(at - 1)
        else return
        e.preventDefault()
      }}
    >
      {children(steps[at]!, at)}
      <div className="mt-4 flex items-center gap-1.5">
        <Button variant="secondary" className="px-2.5" aria-label={tr('В начало')} disabled={at === 0} onClick={() => go(0)}>
          <ChevronsLeft size={18} aria-hidden />
        </Button>
        <Button variant="secondary" className="px-2.5" aria-label={tr('Назад')} disabled={at === 0} onClick={() => go(at - 1)}>
          <ChevronLeft size={18} aria-hidden />
        </Button>
        <input type="range" min={0} max={n - 1} value={at} onChange={(e) => go(Number(e.target.value))} aria-label={tr('Шаг')} className="min-w-0 flex-1 accent-[var(--color-action)]" />
        <Button variant="secondary" className="px-2.5" aria-label={tr('Дальше')} disabled={at === n - 1} onClick={() => go(at + 1)}>
          <ChevronRight size={18} aria-hidden />
        </Button>
        <Button variant="secondary" className="px-2.5" aria-label={tr('В конец')} disabled={at === n - 1} onClick={() => go(n - 1)}>
          <ChevronsRight size={18} aria-hidden />
        </Button>
        <span className="w-16 shrink-0 text-right text-sm text-muted tabular-nums">{tr('{i} из {n}', { i: at + 1, n })}</span>
      </div>
    </div>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mt-3 min-h-12 rounded-lg bg-canvas px-3 py-2 text-[15px] leading-snug [text-wrap:pretty]">{children}</p>
}

// ── сортировки ──────────────────────────────────────────────────────────────
const SORT_LABEL: Record<SortAlgo, string> = { insertion: 'Insertion sort', quick: 'Quicksort', merge: 'Merge sort', heap: 'Heapsort' }

function sortNote(n: SortNote): string {
  switch (n.k) {
    case 'start':
      return tr('Исходный массив.')
    case 'key':
      return tr('Берём ключ A[{j}] = {v} и ищем ему место слева.', { j: n.j, v: n.v })
    case 'shift':
      return tr('A[{i}] больше ключа — сдвигаем его вправо.', { i: n.i })
    case 'place':
      return tr('Ставим ключ {v} на позицию {i}.', { i: n.i, v: n.v })
    case 'pivot':
      return tr('PARTITION(A, {p}, {r}): опорный элемент x = A[{r}] = {v}.', { p: n.p, r: n.r, v: n.v })
    case 'swap':
      return tr('A[{j}] ≤ x — меняем местами A[{i}] и A[{j}].', { i: n.i, j: n.j })
    case 'pivotPlaced':
      return tr('Опорный элемент встал на место q = {q}: слева не больше него, справа больше.', { q: n.q })
    case 'merged':
      return tr('MERGE: подмассив A[{p}..{r}] слит в отсортированный.', { p: n.p, r: n.r })
    case 'heapify':
      return tr('MAX-HEAPIFY: меняем A[{i}] с большим ребёнком A[{j}].', { i: n.i, j: n.j })
    case 'built':
      return tr('BUILD-MAX-HEAP готов: A[1] — максимум.')
    case 'extract':
      return tr('Меняем корень A[1] с A[{i}]: максимум уходит в конец, куча уменьшается.', { i: n.i })
    case 'done':
      return tr('Готово: массив отсортирован.')
  }
}

function SortLab() {
  const [text, setText] = useStored('sort:input', '5 2 9 1 5 6 3 8')
  const [algo, setAlgo] = useStored<SortAlgo>('sort:algo', 'quick')
  const a = nums(text)
  const problem = a.some((x) => !Number.isFinite(x)) ? tr('Введите числа через пробел.') : a.length > MAX_ITEMS ? tr('Не больше {n} элементов.', { n: MAX_ITEMS }) : null
  const steps = useMemo(() => (problem ? [] : sortSteps(a, algo)), [problem, text, algo])
  const lo = Math.min(...a)
  const hi = Math.max(...a)
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block">
          <span className={label}>{tr('Массив')}</span>
          <input className={field} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </label>
        <Chips name={tr('Алгоритм')} value={algo} onChange={setAlgo} options={SORT_ALGOS.map((id) => ({ id, label: SORT_LABEL[id] }))} />
      </div>
      {problem ? (
        <Problem>{problem}</Problem>
      ) : (
        <Stepper key={`${algo}:${text}`} steps={steps}>
          {(s) => (
            <>
              <div className="flex min-h-32 items-end gap-1.5 overflow-x-auto pb-1">
                {s.a.map((v, k) => {
                  const out = s.range && (k < s.range[0] || k > s.range[1])
                  return (
                    <div key={k} className={cx('flex flex-col items-center gap-1 transition-opacity', out && 'opacity-35')}>
                      <div
                        className={cx(
                          'grid min-w-10 place-items-start justify-center rounded-md border pt-1 text-sm font-semibold tabular-nums transition-[height,background-color,border-color] duration-200',
                          s.hi.includes(k) ? 'border-warning bg-warning-soft text-warning' : s.sorted.includes(k) ? 'border-success/50 bg-success-soft text-success' : 'border-action/25 bg-accent text-navy',
                        )}
                        style={{ height: 28 + (hi > lo ? (72 * (v - lo)) / (hi - lo) : 36) }}
                      >
                        {fmt(v)}
                      </div>
                      <span className="text-[11px] text-muted tabular-nums">{k + 1}</span>
                    </div>
                  )
                })}
              </div>
              <Note>{sortNote(s.note)}</Note>
            </>
          )}
        </Stepper>
      )}
    </div>
  )
}

// ── графы ───────────────────────────────────────────────────────────────────
const SAMPLE_GRAPH = 's u 10\ns x 5\nu v 1\nu x 2\nx u 3\nx v 9\nx y 2\ny s 7\ny v 6\nv y 4'
const esc = (s: string) => s.replace(/["<>#&]/g, '')

function useGraph() {
  const [text, setText] = useStored('graph:edges', SAMPLE_GRAPH)
  const [src, setSrc] = useStored('graph:source', 's')
  const g = useMemo(() => parseGraph(text), [text])
  let problem: string | null = null
  if (isParseError(g))
    problem =
      g.kind === 'tooMany'
        ? tr('Строка {line}: не больше {n} вершин.', { line: g.line, n: MAX_ITEMS })
        : g.kind === 'weight'
          ? tr('Строка {line}: вес должен быть числом.', { line: g.line })
          : tr('Строка {line}: нужно «откуда куда вес», например «a b 4».', { line: g.line })
  else if (!g.vertices.length) problem = tr('Добавьте хотя бы одно ребро.')
  const graph = problem ? null : (g as Graph)
  const source = graph && graph.vertices.includes(src) ? src : (graph?.vertices[0] ?? '')
  return { text, setText, graph, problem, source, setSrc }
}

function GraphInput({ G, withSource = true }: { G: ReturnType<typeof useGraph>; withSource?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
      <label className="block">
        <span className={label}>{tr('Рёбра: «откуда куда вес», по одному в строке')}</span>
        <textarea className={cx(field, 'h-36 font-mono text-sm')} value={G.text} onChange={(e) => G.setText(e.target.value)} spellCheck={false} />
      </label>
      {withSource && G.graph && (
        <label className="block">
          <span className={label}>{tr('Источник')}</span>
          <select className={field} value={G.source} onChange={(e) => G.setSrc(e.target.value)}>
            {G.graph.vertices.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  )
}

type DState = { d: Record<string, number>; pi: Record<string, string | null>; S?: string[]; u?: string | null; changed: string[] }

/** Код mermaid-steps: вершины с текущим d, рёбра дерева π выделены зелёным. */
function graphCode(g: Graph, states: DState[], narration: string[]) {
  const id = new Map(g.vertices.map((v, i) => [v, `n${i}`]))
  const lines = ['flowchart LR', ...g.edges.map((e) => `  ${id.get(e.from)} -->|"${fmt(e.w)}"| ${id.get(e.to)}`)]
  states.forEach((s, k) => {
    lines.push(`%% step: ${narration[k]!.replace(/\n/g, ' ')}`)
    for (const v of g.vertices) lines.push(`  ${id.get(v)}(("${esc(v)}<br/>${fmt(s.d[v]!)}"))`)
    const cls = (name: string, vs: string[]) => vs.length && lines.push(`  class ${vs.map((v) => id.get(v)).join(',')} ${name}`)
    const S = s.S ?? []
    cls('open', g.vertices.filter((v) => !S.includes(v) && s.d[v]! < Infinity && v !== s.u))
    cls('done', S.filter((v) => v !== s.u))
    if (s.u) cls('now', [s.u])
    cls('hot', s.changed)
    const seen = new Set<string>()
    const tree = g.edges.flatMap((e, i) => (s.pi[e.to] === e.from && !seen.has(e.to) && seen.add(e.to) ? [i] : []))
    if (tree.length) lines.push(`  linkStyle ${tree.join(',')} stroke:#237b69,stroke-width:3px`)
  })
  return lines.join('\n')
}

function ResultTable({ g, s, d, pi }: { g: Graph; s: string; d: Record<string, number>; pi: Record<string, string | null> }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-muted">
          <tr>
            <th className="py-1.5 pr-4 font-medium">{tr('Вершина')}</th>
            <th className="py-1.5 pr-4 font-medium">d</th>
            <th className="py-1.5 pr-4 font-medium">π</th>
            <th className="py-1.5 font-medium">{tr('Путь')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-divider tabular-nums">
          {g.vertices.map((v) => (
            <tr key={v}>
              <td className="py-1.5 pr-4 font-semibold text-navy">{v}</td>
              <td className="py-1.5 pr-4">{fmt(d[v]!)}</td>
              <td className="py-1.5 pr-4">{pi[v] ?? 'NIL'}</td>
              <td className="py-1.5">{pathTo(pi, s, v)?.join(' → ') ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DijkstraLab() {
  const G = useGraph()
  const run = useMemo(() => {
    if (!G.graph) return null
    try {
      return dijkstra(G.graph, G.source)
    } catch {
      return 'negative' as const
    }
  }, [G.graph, G.source])
  const code = useMemo(() => {
    if (!G.graph || !run || run === 'negative') return ''
    const narr = run.map((s, k) =>
      k === 0
        ? tr('INITIALIZE: d[{s}] = 0, у остальных вершин d = ∞.', { s: G.source })
        : `${tr('EXTRACT-MIN берёт {u} (d = {d}) и добавляет в S.', { u: s.u!, d: fmt(s.d[s.u!]!) })} ${s.changed.length ? tr('Релаксация уменьшила d у: {list}.', { list: s.changed.join(', ') }) : tr('Ни одна оценка не уменьшилась.')}`,
    )
    return graphCode(G.graph, run, narr)
  }, [G.graph, G.source, run])
  return (
    <div className="space-y-4">
      <GraphInput G={G} />
      {G.problem && <Problem>{G.problem}</Problem>}
      {run === 'negative' && <Problem>{tr('В графе есть отрицательный вес: Dijkstra здесь даёт неверный ответ. Используйте Bellman-Ford.')}</Problem>}
      {G.graph && run && run !== 'negative' && (
        <>
          <StepDiagram key={code} code={code} caption={tr('Оранжевая — извлечена сейчас, зелёные — в S, синие пунктирные — в очереди с конечной оценкой; зелёные рёбра — дерево π.')} />
          <ResultTable g={G.graph} s={G.source} d={run.at(-1)!.d} pi={run.at(-1)!.pi} />
        </>
      )}
    </div>
  )
}

function BellmanLab() {
  const G = useGraph()
  const run = useMemo(() => (G.graph ? bellmanFord(G.graph, G.source) : null), [G.graph, G.source])
  const code = useMemo(() => {
    if (!G.graph || !run) return ''
    const n = G.graph.vertices.length - 1
    const narr = run.map((s) =>
      s.pass === 0
        ? tr('INITIALIZE: d[{s}] = 0, у остальных d = ∞. Впереди |V| − 1 = {n} проходов по всем рёбрам и проверка.', { s: G.source, n })
        : s.check
          ? s.cycle
            ? tr('Проверочный проход: d всё ещё уменьшается у {list} — **есть отрицательный цикл**, кратчайших путей нет.', { list: s.changed.join(', ') })
            : tr('Проверочный проход: ничего не изменилось — **отрицательного цикла нет**, d окончательны.')
          : s.changed.length
            ? tr('Проход {k} из {n}: d уменьшилось у {list}.', { k: s.pass, n, list: s.changed.join(', ') })
            : tr('Проход {k} из {n}: ничего не изменилось.', { k: s.pass, n }),
    )
    return graphCode(G.graph, run, narr)
  }, [G.graph, G.source, run])
  const last = run?.at(-1)
  return (
    <div className="space-y-4">
      <GraphInput G={G} />
      {G.problem && <Problem>{G.problem}</Problem>}
      {G.graph && run && last && (
        <>
          <StepDiagram key={code} code={code} caption={tr('Рёбра релаксируются в порядке ввода; оранжевая обводка — d уменьшилось на этом проходе, зелёные рёбра — дерево π.')} />
          {last.cycle ? <Problem>{tr('Есть отрицательный цикл, достижимый из источника.')}</Problem> : <ResultTable g={G.graph} s={G.source} d={last.d} pi={last.pi} />}
        </>
      )}
    </div>
  )
}

function FloydLab() {
  const G = useGraph()
  const run = useMemo(() => (G.graph ? floyd(G.graph) : null), [G.graph])
  return (
    <div className="space-y-4">
      <GraphInput G={G} withSource={false} />
      {G.problem && <Problem>{G.problem}</Problem>}
      {G.graph && run && (
        <Stepper key={G.text} steps={run}>
          {(s) => {
            const k = s.k - 1
            const v = G.graph!.vertices
            return (
              <>
                <div className="overflow-x-auto">
                  <table className="mx-auto border-separate border-spacing-1 text-sm tabular-nums">
                    <caption className="mb-2 text-left font-semibold text-navy">
                      D<sup>({s.k})</sup>
                    </caption>
                    <thead>
                      <tr>
                        <th />
                        {v.map((x, j) => (
                          <th key={x} className={cx('min-w-11 px-2 py-1 font-semibold', j === k ? 'text-action' : 'text-muted')}>
                            {x}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.D.map((row, i) => (
                        <tr key={i}>
                          <th className={cx('px-2 py-1 text-right font-semibold', i === k ? 'text-action' : 'text-muted')}>{v[i]}</th>
                          {row.map((x, j) => {
                            const up = s.improved.some(([a, b]) => a === i && b === j)
                            return (
                              <td
                                key={j}
                                className={cx(
                                  'rounded-md px-2 py-1.5 text-center transition-colors',
                                  up ? 'bg-warning-soft font-semibold text-warning' : i === k || j === k ? 'bg-accent text-navy' : i === j ? 'bg-canvas text-muted' : 'bg-canvas',
                                )}
                              >
                                {fmt(x)}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Note>
                  {s.k === 0
                    ? tr('D⁽⁰⁾ = W: веса рёбер, 0 на диагонали, ∞ — ребра нет.')
                    : tr('k = {k}: разрешаем пути через вершину {v} (синие строка и столбец). Улучшено ячеек: {n}.', { k: s.k, v: v[k]!, n: s.improved.length })}{' '}
                  {s.negativeCycle && <strong>{tr('На диагонали отрицательное число — есть отрицательный цикл.')}</strong>}
                </Note>
              </>
            )
          }}
        </Stepper>
      )}
    </div>
  )
}

// ── красно-чёрное дерево ────────────────────────────────────────────────────
function rbNote(n: RBNote): string {
  switch (n.k) {
    case 'insert':
      return tr('Вставляем {key} как в обычное BST и красим в красный.', { key: n.key })
    case 'parentBlack':
      return tr('Вставили {key}: родитель чёрный — свойства не нарушены.', { key: n.key })
    case 'uncleRed':
      return tr('У {key} красные родитель и дядя: перекрашиваем их в чёрный, деда {g} — в красный и продолжаем от деда.', { key: n.key, g: n.g })
    case 'triangle':
      return tr('Дядя чёрный, «треугольник»: поворот в родителе {p} превращает его в «линию».', { p: n.p })
    case 'line':
      return tr('Дядя чёрный, «линия»: поворот в деде {g}, родитель и дед меняются цветами.', { g: n.g })
    case 'root':
      return tr('Корень {key} перекрашиваем в чёрный.', { key: n.key })
    case 'duplicate':
      return tr('Ключ {key} уже есть в дереве — пропускаем.', { key: n.key })
  }
}

/** Раскладка: x — номер в симметричном обходе, y — глубина; левый ребёнок всегда левее. */
function RBTreeSvg({ tree, focus }: { tree: RBNode | null; focus: number | null }) {
  if (!tree) return <p className="py-8 text-center text-muted">{tr('Дерево пусто.')}</p>
  const pos = new Map<RBNode, { x: number; y: number }>()
  const edges: [RBNode, RBNode][] = []
  let x = 0
  const walk = (n: RBNode | null, y: number) => {
    if (!n) return
    walk(n.l, y + 1)
    pos.set(n, { x: x++, y })
    walk(n.r, y + 1)
    for (const c of [n.l, n.r]) if (c) edges.push([n, c])
  }
  walk(tree, 0)
  const W = 46
  const H = 60
  const at = (n: RBNode) => ({ cx: pos.get(n)!.x * W + W / 2 + 4, cy: pos.get(n)!.y * H + 24 })
  const w = x * W + 8
  const h = (Math.max(...[...pos.values()].map((p) => p.y)) + 1) * H
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto block h-auto max-h-96 w-full" style={{ maxWidth: w * 1.4 }} role="img" aria-label={tr('Красно-чёрное дерево')}>
      {edges.map(([p, c]) => (
        <line key={`e${c.k}`} x1={at(p).cx} y1={at(p).cy} x2={at(c).cx} y2={at(c).cy} stroke="var(--color-control)" strokeWidth={1.5} />
      ))}
      {[...pos.keys()].map((n) => (
        <g key={n.k} transform={`translate(${at(n).cx} ${at(n).cy})`}>
          {n.k === focus && <circle r={22} fill="none" stroke="var(--color-action)" strokeWidth={3} />}
          <circle r={17} fill={n.red ? 'var(--color-error)' : 'var(--color-ink)'} />
          <text textAnchor="middle" dy="0.35em" fill="white" fontSize={13} fontWeight={600}>
            {n.k}
          </text>
        </g>
      ))}
    </svg>
  )
}

function RBLab() {
  const [text, setText] = useStored('rb:keys', '41 38 31 12 19 8')
  const keys = nums(text)
  const problem = keys.some((k) => !Number.isInteger(k)) ? tr('Введите целые числа через пробел.') : keys.length > MAX_ITEMS ? tr('Не больше {n} элементов.', { n: MAX_ITEMS }) : !keys.length ? tr('Введите хотя бы один ключ.') : null
  const steps = useMemo(() => (problem ? [] : rbInsertSteps(keys)), [problem, text])
  return (
    <div className="space-y-4">
      <label className="block">
        <span className={label}>{tr('Ключи в порядке вставки')}</span>
        <input className={field} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </label>
      {problem ? (
        <Problem>{problem}</Problem>
      ) : (
        <Stepper key={text} steps={steps}>
          {(s) => (
            <>
              <RBTreeSvg tree={s.tree} focus={s.focus} />
              <Note>{rbNote(s.note)}</Note>
            </>
          )}
        </Stepper>
      )}
    </div>
  )
}

// ── CPU-планировщик ─────────────────────────────────────────────────────────
const POLICY_LABEL: Record<Policy, string> = { fcfs: 'FCFS', sjf: 'SJF', srtf: 'SRTF', priority: 'Priority', 'priority-p': 'Priority (preemptive)', rr: 'RR', mlfq: 'MLFQ' }
const TONES = ['bg-accent text-navy', 'bg-success-soft text-success', 'bg-warning-soft text-warning', 'bg-error-soft text-error', 'bg-[#efe9fb] text-[#5b3fa3]', 'bg-[#e6f4f8] text-[#1f6378]']

function SchedLab() {
  const [text, setText] = useStored('sched:jobs', 'P1 0 8\nP2 1 4\nP3 2 9\nP4 3 5')
  const [policy, setPolicy] = useStored<Policy>('sched:policy', 'srtf')
  const [quantum, setQuantum] = useStored('sched:quantum', 4)
  const parsed = useMemo(() => {
    const jobs: Job[] = []
    const lines = text.split('\n')
    for (let i = 0; i < lines.length; i++) {
      const p = lines[i]!.trim().split(/[\s,]+/).filter(Boolean)
      if (!p.length) continue
      const [arrival, burst, priority] = p.slice(1).map(Number)
      if (p.length < 3 || p.length > 4 || ![arrival, burst, ...(p.length === 4 ? [priority] : [])].every((x) => Number.isInteger(x) && x! >= 0) || !burst)
        return tr('Строка {line}: нужно «имя приход длительность [приоритет]», целые числа.', { line: i + 1 })
      jobs.push({ id: p[0]!, arrival: arrival!, burst: burst!, priority })
    }
    if (!jobs.length) return tr('Добавьте хотя бы один процесс.')
    if (jobs.length > MAX_ITEMS) return tr('Не больше {n} процессов.', { n: MAX_ITEMS })
    if (new Set(jobs.map((j) => j.id)).size < jobs.length) return tr('Имена процессов должны быть разными.')
    if (jobs.reduce((s, j) => s + j.burst, 0) + Math.max(...jobs.map((j) => j.arrival)) > 500) return tr('Слишком длинное расписание: сократите длительности.')
    return jobs
  }, [text])
  const q = Math.max(1, Math.min(50, Math.round(quantum) || 1))
  const result = typeof parsed === 'string' ? null : schedule(parsed, policy, { quantum: q })
  const tone = (id: string | null) => (id == null || typeof parsed === 'string' ? 'bg-canvas text-muted' : TONES[parsed.findIndex((j) => j.id === id) % TONES.length])
  const end = result?.slices.at(-1)?.end ?? 1
  const withPriority = typeof parsed !== 'string' && parsed.some((j) => j.priority != null)
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <label className="block">
          <span className={label}>{tr('Процессы: «имя приход длительность [приоритет]»')}</span>
          <textarea className={cx(field, 'h-32 font-mono text-sm')} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </label>
        <div className="space-y-3 sm:w-64">
          <Chips name={tr('Алгоритм')} value={policy} onChange={setPolicy} options={POLICIES.map((id) => ({ id, label: POLICY_LABEL[id] }))} />
          {(policy === 'rr' || policy === 'mlfq') && (
            <label className="block">
              <span className={label}>{policy === 'rr' ? tr('Квант') : tr('Квант верхнего уровня (дальше ×2, ×4)')}</span>
              <input type="number" min={1} max={50} className={field} value={quantum} onChange={(e) => setQuantum(Number(e.target.value))} />
            </label>
          )}
        </div>
      </div>
      {typeof parsed === 'string' && <Problem>{parsed}</Problem>}
      {result && typeof parsed !== 'string' && (
        <>
          <div className="overflow-x-auto px-3 pb-1">
            <div className="relative flex h-12 min-w-[36rem] overflow-hidden rounded-lg border border-divider">
              {result.slices.map((s) => (
                <div
                  key={s.start}
                  className={cx('grid place-items-center border-r border-surface text-sm font-semibold last:border-r-0', tone(s.id))}
                  style={{ width: `${((s.end - s.start) / end) * 100}%` }}
                  title={`${s.id ?? tr('простой')}: ${s.start}–${s.end}`}
                >
                  {s.end - s.start >= end / 40 ? (s.id ?? '·') : ''}
                </div>
              ))}
            </div>
            <div className="relative h-5 min-w-[36rem] text-[11px] text-muted tabular-nums">
              {[0, ...result.slices.map((s) => s.end)].map((t) => (
                <span key={t} className="absolute -translate-x-1/2" style={{ left: `${(t / end) * 100}%` }}>
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="text-left text-muted">
                <tr>
                  {[tr('Процесс'), tr('Приход'), tr('Длительность'), ...(withPriority ? [tr('Приоритет')] : []), tr('Завершение'), 'Turnaround', 'Waiting', 'Response'].map((h) => (
                    <th key={h} className="py-1.5 pr-4 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {parsed.map((j) => {
                  const st = result.stats[j.id]!
                  return (
                    <tr key={j.id}>
                      <td className="py-1.5 pr-4 font-semibold text-navy">{j.id}</td>
                      <td className="py-1.5 pr-4">{j.arrival}</td>
                      <td className="py-1.5 pr-4">{j.burst}</td>
                      {withPriority && <td className="py-1.5 pr-4">{j.priority ?? '—'}</td>}
                      <td className="py-1.5 pr-4">{st.completion}</td>
                      <td className="py-1.5 pr-4">{st.turnaround}</td>
                      <td className="py-1.5 pr-4">{st.waiting}</td>
                      <td className="py-1.5 pr-4">{st.response}</td>
                    </tr>
                  )
                })}
                <tr className="font-semibold">
                  <td className="py-1.5 pr-4" colSpan={withPriority ? 5 : 4}>
                    {tr('Среднее')}
                  </td>
                  <td className="py-1.5 pr-4">{+result.avg.turnaround.toFixed(2)}</td>
                  <td className="py-1.5 pr-4">{+result.avg.waiting.toFixed(2)}</td>
                  <td className="py-1.5 pr-4">{+result.avg.response.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted">{tr('Правила: меньшее число приоритета — выше приоритет; в RR пришедший процесс встаёт в очередь раньше вытесненного в тот же момент; при равенстве раньше идёт тот, кто раньше пришёл.')}</p>
        </>
      )}
    </div>
  )
}

// ── замещение страниц ───────────────────────────────────────────────────────
const REPLACE_LABEL: Record<ReplacePolicy, string> = { fifo: 'FIFO', lru: 'LRU', opt: 'OPT', clock: 'Clock' }

function PagingLab() {
  const [text, setText] = useStored('paging:refs', '7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1')
  const [frames, setFrames] = useStored('paging:frames', 3)
  const [policy, setPolicy] = useStored<ReplacePolicy>('paging:policy', 'lru')
  const refs = nums(text)
  const nF = Math.max(1, Math.min(8, Math.round(frames) || 1))
  const problem = !refs.length ? tr('Введите номера страниц через пробел.') : refs.some((r) => !Number.isInteger(r) || r < 0) ? tr('Номера страниц — целые неотрицательные числа.') : refs.length > 40 ? tr('Не больше 40 обращений.') : null
  const r = problem ? null : replace(refs, nF, policy)
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <label className="block">
          <span className={label}>{tr('Строка обращений')}</span>
          <input className={field} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </label>
        <label className="block">
          <span className={label}>{tr('Кадров')}</span>
          <input type="number" min={1} max={8} className={field} value={frames} onChange={(e) => setFrames(Number(e.target.value))} />
        </label>
      </div>
      <Chips name={tr('Алгоритм')} value={policy} onChange={setPolicy} options={REPLACE_POLICIES.map((id) => ({ id, label: REPLACE_LABEL[id] }))} />
      {problem && <Problem>{problem}</Problem>}
      {r && (
        <>
          <div className="overflow-x-auto pb-1">
            <table className="border-separate border-spacing-1 text-sm tabular-nums">
              <thead>
                <tr>
                  <th className="pr-2 text-right text-xs font-medium text-muted">{tr('Обращение')}</th>
                  {r.steps.map((s, t) => (
                    <th key={t} className="min-w-8 font-semibold text-navy">
                      {s.ref}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: nF }, (_, f) => (
                  <tr key={f}>
                    <th className="pr-2 text-right text-xs font-medium text-muted">{tr('Кадр {n}', { n: f + 1 })}</th>
                    {r.steps.map((s, t) => {
                      const fresh = !s.hit && s.frames[f] === s.ref
                      return (
                        <td key={t} className={cx('rounded-md px-1.5 py-1 text-center', fresh ? 'bg-warning-soft font-semibold text-warning' : s.hit && s.frames[f] === s.ref ? 'bg-success-soft text-success' : 'bg-canvas', s.hand === f && 'ring-2 ring-action/50')}>
                          {s.frames[f] ?? ''}
                          {s.use && s.frames[f] != null && <sup className="ml-0.5 text-[10px] text-muted">{s.use[f]}</sup>}
                        </td>
                      )
                    })}
                  </tr>
                ))}
                <tr>
                  <th className="pr-2 text-right text-xs font-medium text-muted">{tr('Итог')}</th>
                  {r.steps.map((s, t) => (
                    <td key={t} className={cx('text-center text-xs font-semibold', s.hit ? 'text-success' : 'text-warning')} title={s.evicted != null ? tr('вытеснена {p}', { p: s.evicted }) : undefined}>
                      {s.hit ? '✓' : 'F'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[15px]">{tr('Промахов (page faults): {f}, попаданий: {h}, доля попаданий {p}%.', { f: r.faults, h: r.hits, p: Math.round((r.hits / refs.length) * 100) })}</p>
          <p className="text-xs text-muted">{tr('Оранжевый — страница загружена с промахом, зелёный — попадание. Новая страница встаёт в кадр вытесненной. Для Clock: верхний индекс — бит использования, рамка — положение стрелки после шага.')}</p>
        </>
      )}
    </div>
  )
}

export function AlgoLab({ mode, onMode }: { mode: AlgoMode; onMode: (m: AlgoMode) => void }) {
  const MODES: { id: AlgoMode; label: string }[] = [
    { id: 'sort', label: tr('Сортировки') },
    { id: 'dijkstra', label: 'Dijkstra' },
    { id: 'bellman', label: 'Bellman-Ford' },
    { id: 'floyd', label: 'Floyd-Warshall' },
    { id: 'rb', label: tr('Красно-чёрное дерево') },
    { id: 'sched', label: tr('Планирование CPU') },
    { id: 'paging', label: tr('Замещение страниц') },
  ]
  return (
    <div className="space-y-4">
      <Chips name={tr('Песочница')} value={mode} onChange={onMode} options={MODES} />
      <Card className="p-4 sm:p-5">
        {mode === 'sort' && <SortLab />}
        {mode === 'dijkstra' && <DijkstraLab />}
        {mode === 'bellman' && <BellmanLab />}
        {mode === 'floyd' && <FloydLab />}
        {mode === 'rb' && <RBLab />}
        {mode === 'sched' && <SchedLab />}
        {mode === 'paging' && <PagingLab />}
      </Card>
    </div>
  )
}
