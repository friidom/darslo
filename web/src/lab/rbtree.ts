/**
 * Вставка в красно-чёрное дерево (CLRS RB-INSERT + RB-INSERT-FIXUP) со снимком после каждого действия.
 * Случаи названы как в уроке ca-red-black-trees: дядя красный / дядя чёрный, «треугольник» / «линия».
 */
export type RBNode = { k: number; red: boolean; l: RBNode | null; r: RBNode | null }
export type RBNote =
  | { k: 'insert'; key: number }
  | { k: 'parentBlack'; key: number }
  | { k: 'uncleRed'; key: number; g: number }
  | { k: 'triangle'; key: number; p: number }
  | { k: 'line'; key: number; g: number }
  | { k: 'root'; key: number }
  | { k: 'duplicate'; key: number }
export type RBStep = { tree: RBNode | null; focus: number | null; note: RBNote }

type N = { k: number; red: boolean; l: N | null; r: N | null; p: N | null }

export function rbInsertSteps(keys: number[]): RBStep[] {
  let root: N | null = null
  const steps: RBStep[] = []
  const snap = (n: N | null): RBNode | null => (n ? { k: n.k, red: n.red, l: snap(n.l), r: snap(n.r) } : null)
  const push = (note: RBNote, focus: number | null) => steps.push({ tree: snap(root), focus, note })
  const isRed = (n: N | null) => n?.red === true // NIL — чёрный

  const rotate = (x: N, dir: 'l' | 'r') => {
    // dir = 'l': правый ребёнок y поднимается на место x
    const y = (dir === 'l' ? x.r : x.l)!
    const inner = dir === 'l' ? y.l : y.r
    if (dir === 'l') x.r = inner
    else x.l = inner
    if (inner) inner.p = x
    y.p = x.p
    if (!x.p) root = y
    else if (x === x.p.l) x.p.l = y
    else x.p.r = y
    if (dir === 'l') y.l = x
    else y.r = x
    x.p = y
  }

  for (const key of keys) {
    let y: N | null = null
    let x = root
    while (x && x.k !== key) {
      y = x
      x = key < x.k ? x.l : x.r
    }
    if (x) {
      push({ k: 'duplicate', key }, key)
      continue
    }
    let z: N = { k: key, red: true, l: null, r: null, p: y }
    if (!y) root = z
    else if (key < y.k) y.l = z
    else y.r = z
    push({ k: 'insert', key }, key)

    while (isRed(z.p)) {
      const p = z.p!
      const g = p.p! // красный родитель не может быть корнем
      const left = p === g.l
      const u = left ? g.r : g.l
      if (isRed(u)) {
        p.red = false
        u!.red = false
        g.red = true
        push({ k: 'uncleRed', key: z.k, g: g.k }, g.k)
        z = g
        continue
      }
      if (z === (left ? p.r : p.l)) {
        rotate(p, left ? 'l' : 'r')
        push({ k: 'triangle', key: z.k, p: p.k }, p.k)
        z = p
      }
      const p2 = z.p!
      const g2 = p2.p!
      p2.red = false
      g2.red = true
      rotate(g2, left ? 'r' : 'l')
      push({ k: 'line', key: z.k, g: g2.k }, p2.k)
    }
    if (root!.red) {
      root!.red = false
      push({ k: 'root', key: root!.k }, root!.k)
    } else if (steps.at(-1)!.note.k === 'insert') steps.at(-1)!.note = { k: 'parentBlack', key }
  }
  return steps
}

/** Проверка свойств: корень чёрный, у красного нет красных детей, чёрная высота одинакова; -1 — нарушено. */
export function blackHeight(n: RBNode | null): number {
  if (!n) return 1
  if (n.red && (n.l?.red || n.r?.red)) return -1
  const l = blackHeight(n.l)
  const r = blackHeight(n.r)
  return l === -1 || r === -1 || l !== r ? -1 : l + (n.red ? 0 : 1)
}

export const inorder = (n: RBNode | null): number[] => (n ? [...inorder(n.l), n.k, ...inorder(n.r)] : [])
