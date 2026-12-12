/** Чистая логика тренажёра терминов — без React, чтобы проверять тестом (scripts/test/lab.test.ts). */

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '')

/** Варианты написания термина: целиком, без пояснения в скобках, аббревиатура из скобок. «Write-ahead logging (WAL)» → 3 варианта. */
export function termVariants(term: string): string[] {
  const base = term.replace(/\s*\([^)]*\)\s*/g, ' ').trim()
  const inParens = [...term.matchAll(/\(([^)]+)\)/g)].map((m) => m[1]!)
  return [...new Set([term, base, ...inParens, ...base.split(/\s*\/\s*/)].filter((v) => v.length > 1))]
}

function levenshtein(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
    prev = cur
  }
  return prev[b.length]!
}

/** exact — совпало; typo — одна-две опечатки в длинном слове (засчитываем, но показываем верное написание); wrong. */
export function checkAnswer(answer: string, term: string): 'exact' | 'typo' | 'wrong' {
  const a = norm(answer)
  if (!a) return 'wrong'
  const vs = termVariants(term).map(norm)
  if (vs.includes(a)) return 'exact'
  // ponytail: порог по длине; для коротких аббревиатур опечатки не прощаем
  return vs.some((v) => v.length >= 6 && levenshtein(a, v) <= (v.length >= 12 ? 2 : 1)) ? 'typo' : 'wrong'
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Прячет сам термин в определении, когда спрашиваем «по определению назови термин». */
export function maskTerm(definition: string, term: string): string {
  const vs = termVariants(term)
    .filter((v) => v.length > 2)
    .sort((x, y) => y.length - x.length)
  if (!vs.length) return definition
  return definition.replace(new RegExp(`\\b(?:${vs.map(escapeRe).join('|')})\\b`, 'gi'), '＿＿＿')
}

/** Ящики Лейтнера: 0 — новая карточка, 1–4 — учим, 5 — выучено. */
export const MAX_BOX = 5
export const nextBox = (box: number, knew: boolean) => (knew ? Math.min(MAX_BOX, box + 1) : 1)

/**
 * Следующая карточка: чем ниже ящик, тем чаще она выпадает (вес 2^(5−ящик)), выученные — редко.
 * Подряд одна и та же карточка не выпадает, если есть другие. rnd — для теста.
 */
export function pickNext<T extends { key: string }>(cards: T[], boxes: Record<string, number>, lastKey: string | null, rnd = Math.random): T | null {
  const pool = cards.length > 1 ? cards.filter((c) => c.key !== lastKey) : cards
  if (!pool.length) return null
  const w = pool.map((c) => 2 ** (MAX_BOX - (boxes[c.key] ?? 0)))
  let r = rnd() * w.reduce((s, x) => s + x, 0)
  for (let i = 0; i < pool.length; i++) if ((r -= w[i]!) < 0) return pool[i]!
  return pool.at(-1)!
}
