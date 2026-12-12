/**
 * Пошаговые алгоритмы для песочницы (курс Computer Algorithm). Каждая функция возвращает массив снимков,
 * UI только листает их. Нотация как в уроках (CLRS): PARTITION Ломуто с опорным A[r], MERGE с q = ⌊(p+r)/2⌋,
 * MAX-HEAPIFY / BUILD-MAX-HEAP; d и π; матрицы D⁽ᵏ⁾. Индексы в подписях — с 1, как на слайдах.
 * Ничьи: EXTRACT-MIN берёт вершину с меньшим d, при равенстве — ту, что раньше встретилась во вводе.
 */
export const MAX_ITEMS = 16

// ── сортировки ──────────────────────────────────────────────────────────────
export type SortAlgo = 'insertion' | 'quick' | 'merge' | 'heap'
export const SORT_ALGOS: SortAlgo[] = ['insertion', 'quick', 'merge', 'heap']
export type SortNote =
  | { k: 'start' }
  | { k: 'key'; j: number; v: number }
  | { k: 'shift'; i: number }
  | { k: 'place'; i: number; v: number }
  | { k: 'pivot'; p: number; r: number; v: number }
  | { k: 'swap'; i: number; j: number }
  | { k: 'pivotPlaced'; q: number }
  | { k: 'merged'; p: number; r: number }
  | { k: 'heapify'; i: number; j: number }
  | { k: 'built' }
  | { k: 'extract'; i: number }
  | { k: 'done' }
export type SortStep = { a: number[]; hi: number[]; range?: [number, number]; sorted: number[]; note: SortNote }

export function sortSteps(input: number[], algo: SortAlgo): SortStep[] {
  const a = [...input]
  const n = a.length
  const steps: SortStep[] = []
  let sorted: number[] = []
  const push = (note: SortNote, hi: number[] = [], range?: [number, number]) => steps.push({ a: [...a], hi, range, sorted: [...sorted], note })
  const swap = (i: number, j: number) => ([a[i], a[j]] = [a[j]!, a[i]!])
  push({ k: 'start' })

  if (algo === 'insertion') {
    for (let j = 1; j < n; j++) {
      const key = a[j]!
      push({ k: 'key', j: j + 1, v: key }, [j])
      let i = j - 1
      while (i >= 0 && a[i]! > key) {
        a[i + 1] = a[i]!
        push({ k: 'shift', i: i + 1 }, [i, i + 1])
        i--
      }
      a[i + 1] = key
      push({ k: 'place', i: i + 2, v: key }, [i + 1])
    }
  } else if (algo === 'quick') {
    const qs = (p: number, r: number) => {
      if (p >= r) {
        if (p === r) sorted.push(p)
        return
      }
      const x = a[r]!
      push({ k: 'pivot', p: p + 1, r: r + 1, v: x }, [r], [p, r])
      let i = p - 1
      for (let j = p; j < r; j++)
        if (a[j]! <= x) {
          i++
          swap(i, j)
          if (i !== j) push({ k: 'swap', i: i + 1, j: j + 1 }, [i, j], [p, r])
        }
      swap(i + 1, r)
      sorted.push(i + 1)
      push({ k: 'pivotPlaced', q: i + 2 }, [i + 1], [p, r])
      qs(p, i)
      qs(i + 2, r)
    }
    qs(0, n - 1)
  } else if (algo === 'merge') {
    const ms = (p: number, r: number) => {
      if (p >= r) return
      const q = Math.floor((p + r) / 2)
      ms(p, q)
      ms(q + 1, r)
      const L = a.slice(p, q + 1)
      const R = a.slice(q + 1, r + 1)
      let i = 0
      let j = 0
      for (let k = p; k <= r; k++) a[k] = j >= R.length || (i < L.length && L[i]! <= R[j]!) ? L[i++]! : R[j++]!
      push({ k: 'merged', p: p + 1, r: r + 1 }, [], [p, r])
    }
    ms(0, n - 1)
  } else {
    let size = n
    const heapify = (i: number) => {
      for (;;) {
        const l = 2 * i + 1
        const r = 2 * i + 2
        let m = i
        if (l < size && a[l]! > a[m]!) m = l
        if (r < size && a[r]! > a[m]!) m = r
        if (m === i) return
        swap(i, m)
        push({ k: 'heapify', i: i + 1, j: m + 1 }, [i, m], [0, size - 1])
        i = m
      }
    }
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(i)
    push({ k: 'built' }, [], [0, n - 1])
    for (let i = n - 1; i > 0; i--) {
      swap(0, i)
      size = i
      sorted.push(i)
      push({ k: 'extract', i: i + 1 }, [0, i], [0, i - 1])
      heapify(0)
    }
  }
  sorted = a.map((_, i) => i)
  push({ k: 'done' })
  return steps
}

// ── графы ───────────────────────────────────────────────────────────────────
export type Edge = { from: string; to: string; w: number }
export type Graph = { vertices: string[]; edges: Edge[] }
export type ParseError = { line: number; kind: 'format' | 'weight' | 'tooMany' }

/** Строки «u v w» (ориентированное ребро u→v веса w); пустые строки и # — пропускаются. */
export function parseGraph(text: string): Graph | ParseError {
  const vertices: string[] = []
  const edges: Edge[] = []
  const add = (v: string) => vertices.includes(v) || vertices.push(v)
  const lines = text.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i]!.replace(/#.*/, '').trim()
    if (!s) continue
    const parts = s.split(/[\s,]+/)
    if (parts.length !== 3) return { line: i + 1, kind: 'format' }
    const w = Number(parts[2]!.replace('−', '-'))
    if (!Number.isFinite(w)) return { line: i + 1, kind: 'weight' }
    add(parts[0]!)
    add(parts[1]!)
    if (vertices.length > MAX_ITEMS) return { line: i + 1, kind: 'tooMany' }
    edges.push({ from: parts[0]!, to: parts[1]!, w })
  }
  return { vertices, edges }
}
export const isParseError = (g: Graph | ParseError): g is ParseError => 'kind' in g

export type Dist = Record<string, number> // Infinity — нет пути
export type Pred = Record<string, string | null>
export type DijkstraStep = { d: Dist; pi: Pred; S: string[]; u: string | null; changed: string[] }

export function dijkstra(g: Graph, s: string): DijkstraStep[] {
  if (g.edges.some((e) => e.w < 0)) throw new RangeError('negative-weight')
  const d: Dist = Object.fromEntries(g.vertices.map((v) => [v, v === s ? 0 : Infinity]))
  const pi: Pred = Object.fromEntries(g.vertices.map((v) => [v, null]))
  const S: string[] = []
  const steps: DijkstraStep[] = [{ d: { ...d }, pi: { ...pi }, S: [], u: null, changed: [s] }]
  const Q = [...g.vertices]
  while (Q.length) {
    const u = Q.reduce((x, y) => (d[y]! < d[x]! ? y : x))
    Q.splice(Q.indexOf(u), 1)
    S.push(u)
    const changed: string[] = []
    for (const e of g.edges)
      if (e.from === u && !S.includes(e.to) && d[u]! + e.w < d[e.to]!) {
        d[e.to] = d[u]! + e.w
        pi[e.to] = u
        changed.push(e.to)
      }
    steps.push({ d: { ...d }, pi: { ...pi }, S: [...S], u, changed })
  }
  return steps
}

export type BellmanStep = { pass: number; d: Dist; pi: Pred; changed: string[]; check?: boolean; cycle?: boolean }

/** |V|−1 проходов по всем рёбрам в порядке ввода, затем проверочный проход: если d ещё уменьшается — отрицательный цикл. */
export function bellmanFord(g: Graph, s: string): BellmanStep[] {
  const d: Dist = Object.fromEntries(g.vertices.map((v) => [v, v === s ? 0 : Infinity]))
  const pi: Pred = Object.fromEntries(g.vertices.map((v) => [v, null]))
  const steps: BellmanStep[] = [{ pass: 0, d: { ...d }, pi: { ...pi }, changed: [s] }]
  for (let pass = 1; pass < g.vertices.length; pass++) {
    const changed = new Set<string>()
    for (const e of g.edges)
      if (d[e.from]! + e.w < d[e.to]!) {
        d[e.to] = d[e.from]! + e.w
        pi[e.to] = e.from
        changed.add(e.to)
      }
    steps.push({ pass, d: { ...d }, pi: { ...pi }, changed: [...changed] })
  }
  const bad = [...new Set(g.edges.filter((e) => d[e.from]! + e.w < d[e.to]!).map((e) => e.to))]
  steps.push({ pass: g.vertices.length, d: { ...d }, pi: { ...pi }, changed: bad, check: true, cycle: bad.length > 0 })
  return steps
}

export type FloydStep = { k: number; D: number[][]; improved: [number, number][]; negativeCycle: boolean }

/** D⁽⁰⁾ = W, затем D⁽ᵏ⁾[i][j] = min(D⁽ᵏ⁻¹⁾[i][j], D⁽ᵏ⁻¹⁾[i][k] + D⁽ᵏ⁻¹⁾[k][j]); кратные рёбра — берётся меньший вес. */
export function floyd(g: Graph): FloydStep[] {
  const n = g.vertices.length
  const at = new Map(g.vertices.map((v, i) => [v, i]))
  let D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)))
  for (const e of g.edges) {
    const i = at.get(e.from)!
    const j = at.get(e.to)!
    D[i]![j] = Math.min(D[i]![j]!, e.w)
  }
  const neg = (M: number[][]) => M.some((row, i) => row[i]! < 0)
  const steps: FloydStep[] = [{ k: 0, D: D.map((r) => [...r]), improved: [], negativeCycle: neg(D) }]
  for (let k = 0; k < n; k++) {
    const prev = D
    const improved: [number, number][] = []
    D = prev.map((row, i) =>
      row.map((x, j) => {
        const via = prev[i]![k]! + prev[k]![j]!
        if (via < x) {
          improved.push([i, j])
          return via
        }
        return x
      }),
    )
    steps.push({ k: k + 1, D: D.map((r) => [...r]), improved, negativeCycle: neg(D) })
  }
  return steps
}

/** Путь s → v по π (для подписи «через …»); null — пути нет. */
export function pathTo(pi: Pred, s: string, v: string): string[] | null {
  const path = [v]
  while (path[0] !== s) {
    const p = pi[path[0]!]
    if (p == null || path.includes(p)) return null
    path.unshift(p)
  }
  return path
}
