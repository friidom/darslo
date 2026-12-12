/**
 * Планировщик CPU для песочницы и для проверки ответов в уроках OS (scripts/test/lab.test.ts).
 * Время целое, моделируется по одной единице. Правила как на слайдах курса (Slide 5) и в OSTEP:
 *  - приоритет: меньшее число = выше приоритет;
 *  - RR: процесс, пришедший в момент t, встаёт в очередь раньше процесса, вытесненного в тот же момент;
 *  - ничьи: раньше пришёл → раньше в списке задач; в вытесняющих политиках текущий процесс при равенстве не вытесняется.
 */
export type Job = { id: string; arrival: number; burst: number; priority?: number }
export type Policy = 'fcfs' | 'sjf' | 'srtf' | 'priority' | 'priority-p' | 'rr' | 'mlfq'
export type Slice = { id: string | null; start: number; end: number } // id null — CPU простаивает
export type JobStats = { completion: number; turnaround: number; waiting: number; response: number }
export type Options = { quantum?: number; quanta?: number[]; boost?: number }
export type Schedule = { slices: Slice[]; stats: Record<string, JobStats>; avg: { turnaround: number; waiting: number; response: number } }

export const POLICIES: Policy[] = ['fcfs', 'sjf', 'srtf', 'priority', 'priority-p', 'rr', 'mlfq']

export function schedule(jobs: Job[], policy: Policy, opt: Options = {}): Schedule {
  const q = opt.quantum ?? 4
  const quanta = opt.quanta ?? [q, 2 * q, 4 * q] // MLFQ: квант уровня (он же лимит времени на уровне)
  const order = new Map(jobs.map((j, i) => [j.id, i]))
  const byId = new Map(jobs.map((j) => [j.id, j]))
  const left = new Map(jobs.map((j) => [j.id, j.burst]))
  const first = new Map<string, number>()
  const done = new Map<string, number>()
  const level = new Map<string, number>()
  const used = new Map<string, number>() // MLFQ: сколько отработал на текущем уровне
  const pending = [...jobs].filter((j) => j.burst > 0).sort((a, b) => a.arrival - b.arrival || order.get(a.id)! - order.get(b.id)!)
  let ready: string[] = []
  let queues: string[][] = quanta.map(() => [])
  let cur: string | null = null
  let slice = 0 // RR: сколько текущий отработал в этом кванте
  const slices: Slice[] = []
  for (const j of jobs) if (j.burst <= 0) done.set(j.id, j.arrival)

  // ключ «лучше»: меньше — лучше
  const key = (id: string): number[] => {
    const j = byId.get(id)!
    if (policy === 'sjf') return [j.burst, j.arrival, order.get(id)!]
    if (policy === 'srtf') return [left.get(id)!, j.arrival, order.get(id)!]
    if (policy === 'priority' || policy === 'priority-p') return [j.priority ?? 0, j.arrival, order.get(id)!]
    return [j.arrival, order.get(id)!]
  }
  const less = (a: number[], b: number[]) => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! < b[i]!
    return false
  }
  const best = (ids: string[]) => ids.reduce((x, y) => (less(key(y), key(x)) ? y : x))
  const take = (id: string) => (ready = ready.filter((r) => r !== id))

  for (let t = 0; done.size < jobs.length; t++) {
    while (pending.length && pending[0]!.arrival <= t) {
      const j = pending.shift()!
      ready.push(j.id)
      if (policy === 'mlfq') {
        level.set(j.id, 0)
        used.set(j.id, 0)
        queues[0]!.push(j.id)
      }
    }

    if (policy === 'mlfq') {
      if (opt.boost && t > 0 && t % opt.boost === 0) {
        // буст: все наверх, в порядке уровней; текущий — в конец верхней очереди
        const all = [...queues.flat(), ...(cur ? [cur] : [])]
        queues = quanta.map((_, i) => (i === 0 ? all : []))
        for (const id of all) (level.set(id, 0), used.set(id, 0))
        cur = null
      }
      if (cur && used.get(cur)! >= quanta[level.get(cur)!]!) {
        const l = Math.min(level.get(cur)! + 1, quanta.length - 1)
        level.set(cur, l)
        used.set(cur, 0)
        queues[l]!.push(cur)
        cur = null
      }
      const top = queues.findIndex((qq) => qq.length > 0)
      if (cur && top !== -1 && top < level.get(cur)!) {
        // пришёл процесс с более высоким приоритетом — текущий ждёт в начале своей очереди
        queues[level.get(cur)!]!.unshift(cur)
        cur = null
      }
      if (!cur && top !== -1) cur = queues[queues.findIndex((qq) => qq.length > 0)]!.shift()!
    } else if (policy === 'rr') {
      if (cur && slice >= q) {
        ready.push(cur)
        cur = null
      }
      if (!cur && ready.length) {
        cur = ready.shift()!
        slice = 0
      }
    } else if (policy === 'srtf' || policy === 'priority-p') {
      const pool = cur ? [cur, ...ready] : ready // cur первым: при равенстве не вытесняем
      if (pool.length) {
        const b = best(pool)
        if (b !== cur) {
          if (cur) ready.push(cur)
          cur = b
          take(b)
        }
      }
    } else if (!cur && ready.length) {
      cur = best(ready) // fcfs / sjf / priority — без вытеснения
      take(cur)
    }

    const last = slices.at(-1)
    if (last && last.id === cur && last.end === t) last.end = t + 1
    else slices.push({ id: cur, start: t, end: t + 1 })
    if (!cur) continue
    if (!first.has(cur)) first.set(cur, t)
    left.set(cur, left.get(cur)! - 1)
    slice++
    if (policy === 'mlfq') used.set(cur, used.get(cur)! + 1)
    if (left.get(cur) === 0) {
      done.set(cur, t + 1)
      cur = null
    }
  }

  const stats: Record<string, JobStats> = {}
  for (const j of jobs) {
    const completion = done.get(j.id)!
    stats[j.id] = { completion, turnaround: completion - j.arrival, waiting: completion - j.arrival - j.burst, response: (first.get(j.id) ?? j.arrival) - j.arrival }
  }
  const mean = (f: (s: JobStats) => number) => (jobs.length ? Object.values(stats).reduce((s, x) => s + f(x), 0) / jobs.length : 0)
  return { slices, stats, avg: { turnaround: mean((s) => s.turnaround), waiting: mean((s) => s.waiting), response: mean((s) => s.response) } }
}
