import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkAnswer, maskTerm, nextBox, pickNext, termVariants } from '../../web/src/lab/terms.ts'
import { schedule, type Job } from '../../web/src/lab/sched.ts'
import { addressBits, replace, translate } from '../../web/src/lab/paging.ts'
import {
  SORT_ALGOS,
  bellmanFord,
  dijkstra,
  floyd,
  isParseError,
  parseGraph,
  pathTo,
  sortSteps,
  type Graph,
} from '../../web/src/lab/algo.ts'
import { blackHeight, inorder, rbInsertSteps, type RBNode } from '../../web/src/lab/rbtree.ts'

test('тренажёр терминов: варианты, проверка ответа, маскировка', () => {
  assert.deepEqual(termVariants('Write-ahead logging (WAL)'), [
    'Write-ahead logging (WAL)',
    'Write-ahead logging',
    'WAL',
  ])
  assert.equal(checkAnswer('write ahead logging', 'Write-ahead logging (WAL)'), 'exact')
  assert.equal(checkAnswer('wal', 'Write-ahead logging (WAL)'), 'exact')
  assert.equal(checkAnswer('write-ahead loging', 'Write-ahead logging (WAL)'), 'typo')
  assert.equal(checkAnswer('wl', 'Write-ahead logging (WAL)'), 'wrong') // аббревиатуры без поблажек
  assert.equal(checkAnswer('', 'ACID'), 'wrong')
  assert.equal(checkAnswer('redo log', 'Undo log'), 'wrong')
  assert.equal(
    maskTerm('In WAL, write-ahead logging forces the log first.', 'Write-ahead logging (WAL)'),
    'In ＿＿＿, ＿＿＿ forces the log first.',
  )
})

test('тренажёр терминов: ящики Лейтнера и выбор карточки', () => {
  assert.equal(nextBox(0, true), 1)
  assert.equal(nextBox(5, true), 5)
  assert.equal(nextBox(4, false), 1)
  const cards = [{ key: 'a' }, { key: 'b' }, { key: 'c' }]
  // b выучена (ящик 5): вес 1 против 32 у новых — rnd=0.99 попадает в последнюю по весу невыученную
  assert.equal(pickNext(cards, { b: 5 }, null, () => 0)?.key, 'a')
  assert.equal(pickNext(cards, { b: 5 }, 'a', () => 0.99)?.key, 'c')
  assert.equal(pickNext(cards, {}, 'a', () => 0)?.key, 'b') // та же карточка подряд не выпадает
  assert.equal(pickNext([{ key: 'x' }], {}, 'x')?.key, 'x')
  assert.equal(pickNext([], {}, null), null)
})

const jobs = (...xs: [string, number, number, number?][]): Job[] =>
  xs.map(([id, arrival, burst, priority]) => ({ id, arrival, burst, priority }))
const waits = (s: ReturnType<typeof schedule>) =>
  Object.fromEntries(Object.entries(s.stats).map(([k, v]) => [k, v.waiting]))

test('планировщик: примеры со слайдов курса (Slide 5)', () => {
  const convoy = jobs(['P1', 0, 24], ['P2', 0, 3], ['P3', 0, 3])
  assert.deepEqual(waits(schedule(convoy, 'fcfs')), { P1: 0, P2: 24, P3: 27 })
  assert.equal(schedule(convoy, 'fcfs').avg.waiting, 17)
  // SJF без вытеснения, все пришли в 0: ожидание 3, 16, 9, 0 → 7
  assert.equal(
    schedule(jobs(['P1', 0, 6], ['P2', 0, 8], ['P3', 0, 7], ['P4', 0, 3]), 'sjf').avg.waiting,
    7,
  )
  // SRTF: (10−1) + (1−1) + (17−2) + (5−3) = 26 → 6.5
  const srtf = schedule(jobs(['P1', 0, 8], ['P2', 1, 4], ['P3', 2, 9], ['P4', 3, 5]), 'srtf')
  assert.deepEqual(
    srtf.slices.map((s) => `${s.id}:${s.start}-${s.end}`),
    ['P1:0-1', 'P2:1-5', 'P4:5-10', 'P1:10-17', 'P3:17-26'],
  )
  assert.equal(srtf.avg.waiting, 6.5)
  // приоритет (меньше число — выше): 8.2
  assert.equal(
    schedule(
      jobs(['P1', 0, 10, 3], ['P2', 0, 1, 1], ['P3', 0, 2, 4], ['P4', 0, 1, 5], ['P5', 0, 5, 2]),
      'priority',
    ).avg.waiting,
    8.2,
  )
  // RR, квант 4
  const rr = schedule(convoy, 'rr', { quantum: 4 })
  assert.deepEqual(
    rr.slices.map((s) => `${s.id}:${s.start}-${s.end}`),
    ['P1:0-4', 'P2:4-7', 'P3:7-10', 'P1:10-30'],
  )
  assert.deepEqual(waits(rr), { P1: 6, P2: 4, P3: 7 })
})

test('планировщик: RR-порядок при одновременном приходе, простой и MLFQ', () => {
  // B приходит в 2, когда у A кончается квант: B встаёт в очередь раньше A
  assert.deepEqual(
    schedule(jobs(['A', 0, 4], ['B', 2, 2]), 'rr', { quantum: 2 }).slices.map((s) => s.id),
    ['A', 'B', 'A'],
  )
  assert.deepEqual(schedule(jobs(['A', 2, 1]), 'fcfs').slices, [
    { id: null, start: 0, end: 2 },
    { id: 'A', start: 2, end: 3 },
  ])
  const m = schedule(jobs(['A', 0, 10], ['B', 4, 2]), 'mlfq', { quanta: [2, 4, 8] })
  assert.deepEqual(
    m.slices.map((s) => `${s.id}:${s.start}-${s.end}`),
    ['A:0-4', 'B:4-6', 'A:6-12'],
  )
  assert.equal(m.stats.B!.response, 0)
})

test('замещение страниц и трансляция адресов', () => {
  const belady = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
  assert.equal(replace(belady, 3, 'fifo').faults, 9)
  assert.equal(replace(belady, 4, 'fifo').faults, 10) // аномалия Белади
  const s = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1]
  assert.equal(replace(s, 3, 'fifo').faults, 15)
  assert.equal(replace(s, 3, 'lru').faults, 12)
  assert.equal(replace(s, 3, 'opt').faults, 9)
  const clock = replace([1, 2, 3, 1, 4], 3, 'clock')
  assert.equal(clock.steps[4]!.evicted, 1) // все биты 1 → стрелка обходит круг и вытесняет слот 0
  assert.deepEqual(clock.steps[4]!.frames, [4, 2, 3])
  assert.deepEqual(translate(21, 16, [3, 7, null, 2]), {
    vpn: 1,
    offset: 5,
    offsetBits: 4,
    pfn: 7,
    paddr: 117,
    fault: false,
    valid: true,
  })
  assert.equal(translate(37, 16, [3, 7, null, 2]).fault, true)
  assert.deepEqual(addressBits(2 ** 14, 2 ** 6), { total: 14, offset: 6, vpn: 8, pages: 256 })
})

// детерминированный ГПСЧ для проверок свойств
const rng = (seed: number) => () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31

test('сортировки: результат совпадает с Array.sort, quicksort по Ломуто', () => {
  const r = rng(7)
  for (let n = 0; n <= 16; n++) {
    const a = Array.from({ length: n }, () => Math.floor(r() * 20) - 5)
    const want = [...a].sort((x, y) => x - y)
    for (const algo of SORT_ALGOS)
      assert.deepEqual(sortSteps(a, algo).at(-1)!.a, want, `${algo} на [${a}]`)
  }
  // PARTITION с опорным A[r] = 4: после первого разбиения 4 стоит на позиции 4 (с 1)
  const q = sortSteps([2, 8, 7, 1, 3, 5, 6, 4], 'quick')
  assert.deepEqual(q.find((s) => s.note.k === 'pivotPlaced')!.a, [2, 1, 3, 4, 7, 5, 6, 8])
  assert.deepEqual(
    sortSteps([16, 4, 10, 14, 7, 9, 3, 2, 8, 1], 'heap').find((s) => s.note.k === 'built')!.a,
    [16, 14, 10, 8, 7, 9, 3, 2, 4, 1],
  )
})

const g = (text: string): Graph => {
  const x = parseGraph(text)
  assert.ok(!isParseError(x), JSON.stringify(x))
  return x
}

test('Dijkstra: пример со слайдов урока ca-dijkstra, отказ на отрицательных весах', () => {
  const G = g('s u 10\ns x 5\nu v 1\nu x 2\nx u 3\nx v 9\nx y 2\ny s 7\ny v 6\nv y 4')
  const st = dijkstra(G, 's')
  assert.deepEqual(
    st.slice(1).map((x) => x.u),
    ['s', 'x', 'y', 'u', 'v'],
  )
  assert.deepEqual(st.at(-1)!.d, { s: 0, u: 8, x: 5, v: 9, y: 7 })
  assert.deepEqual(pathTo(st.at(-1)!.pi, 's', 'v'), ['s', 'x', 'u', 'v'])
  assert.throws(() => dijkstra(g('a b -1'), 'a'), /negative-weight/)
  assert.deepEqual(parseGraph('a b'), { line: 1, kind: 'format' })
  assert.deepEqual(parseGraph('a b x'), { line: 1, kind: 'weight' })
})

test('Bellman-Ford и Floyd: примеры уроков и отрицательный цикл', () => {
  const st = bellmanFord(g('A D 8\nA B 4\nA C 5\nB C −3\nC E 4\nD E 2\nE D 1'), 'A')
  assert.equal(st.length, 1 + 4 + 1) // INITIALIZE, |V|−1 проходов, проверка
  assert.deepEqual(st.at(-1)!.d, { A: 0, D: 6, B: 4, C: 1, E: 5 })
  assert.equal(st.at(-1)!.cycle, false)
  assert.equal(bellmanFord(g('a b 3\nb c 2\nc a -6'), 'a').at(-1)!.cycle, true)
  const f = floyd(g('1 2 4\n1 3 5\n2 1 2\n3 2 -3'))
  assert.deepEqual(f.at(-1)!.D, [
    [0, 2, 5],
    [2, 0, 7],
    [-1, -3, 0],
  ])
  assert.equal(floyd(g('a b 3\nb c 2\nc a -6')).at(-1)!.negativeCycle, true)
})

test('графы: Dijkstra, Bellman-Ford и Floyd совпадают на случайных графах', () => {
  const r = rng(42)
  for (let round = 0; round < 40; round++) {
    const n = 2 + Math.floor(r() * 7)
    const lines: string[] = []
    for (let i = 0; i < n * 2; i++)
      lines.push(`v${Math.floor(r() * n)} v${Math.floor(r() * n)} ${Math.floor(r() * 10)}`)
    const G = g(lines.join('\n'))
    const s = G.vertices[0]!
    const dj = dijkstra(G, s).at(-1)!.d
    assert.deepEqual(bellmanFord(G, s).at(-1)!.d, dj)
    const row = floyd(G).at(-1)!.D[0]!
    assert.deepEqual(Object.fromEntries(G.vertices.map((v, i) => [v, row[i]])), dj)
  }
})

test('красно-чёрное дерево: упражнение урока и свойства после каждой вставки', () => {
  const st = rbInsertSteps([41, 38, 31, 12, 19, 8])
  const show = (n: RBNode | null): string =>
    n ? `${n.k}${n.red ? 'R' : 'B'}(${show(n.l)},${show(n.r)})` : ''
  assert.equal(show(st.at(-1)!.tree), '38B(19R(12B(8R(,),),31B(,)),41B(,))')
  assert.deepEqual(
    st.filter((s) => s.note.k !== 'insert').map((s) => s.note.k),
    ['root', 'parentBlack', 'line', 'uncleRed', 'root', 'triangle', 'line', 'uncleRed'],
  )
  const r = rng(3)
  for (let round = 0; round < 30; round++) {
    const keys = Array.from({ length: 16 }, () => Math.floor(r() * 40))
    const steps = rbInsertSteps(keys)
    for (let i = 0; i < steps.length; i++) {
      const next = steps[i + 1]
      if (next && next.note.k !== 'insert' && next.note.k !== 'duplicate') continue // проверяем только после завершения вставки
      const t = steps[i]!.tree
      assert.ok(!t?.red, 'корень чёрный')
      assert.notEqual(blackHeight(t), -1, 'красные без красных детей, чёрная высота одинакова')
      const io = inorder(t)
      assert.deepEqual(
        io,
        [...io].sort((a, b) => a - b),
      )
    }
    assert.deepEqual(
      inorder(steps.at(-1)!.tree),
      [...new Set(keys)].sort((a, b) => a - b),
    )
  }
})
