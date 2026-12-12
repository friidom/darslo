/**
 * Автоссылки на термины глоссария в тексте урока.
 * Варианты написания выводятся из самого термина, без ручных алиасов:
 *   "Joint application development (JAD)" → "Joint application development", "JAD"
 *   "SDLC (systems development life cycle)" → "SDLC", "systems development life cycle"
 */

/** Слова, которые в тексте часто значат не термин («user interface»). Явные ссылки [..](term:..) работают всегда. */
const AMBIGUOUS = new Set(['interface'])

const ACRONYM = /^(?=(?:.*[A-Z]){2})[A-Z0-9][A-Za-z0-9+\-/]{1,9}$/
const isAcronym = (s: string) => ACRONYM.test(s) && !s.includes(' ')

export function termVariants(term: string): string[] {
  const out = new Set<string>()
  const clean = term.replace(/[«»"]/g, '').trim()
  const paren = /^(.*?)\s*\(([^)]+)\)\s*(.*)$/.exec(clean)
  if (paren) {
    const outside = `${paren[1]} ${paren[3]}`.trim()
    const inside = paren[2]!.trim()
    if (outside) out.add(outside)
    // «2PL», «JAD», «T/O»; длинное пояснение в скобках — тоже вариант («systems development life cycle»)
    for (const part of inside.split(/\s*,\s*/)) if (isAcronym(part) || part.split(' ').length >= 2) out.add(part)
  } else out.add(clean)
  return [...out].filter((v) => v.length >= 3 && !AMBIGUOUS.has(v.toLowerCase()))
}

export type TermHit = { slug: string; text: string; index: number }
export type TermMatcher = (text: string) => TermHit[]

// с флагом u экранируются только синтаксические символы (не «-»)
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
// граница слова с учётом кириллицы и символов внутри терминов (B+tree, 0/1, T/O)
const B = '(?<![\\p{L}\\p{N}_\\-+/])'
const E = '(?![\\p{L}\\p{N}_\\-+/])'

/** Все вхождения терминов в тексте: длинные варианты важнее коротких, аббревиатуры — с учётом регистра. */
export function buildTermMatcher(terms: { slug: string; term: string }[]): TermMatcher {
  const phrase = new Map<string, string>()
  const acronym = new Map<string, string>()
  for (const t of terms)
    for (const v of termVariants(t.term)) {
      if (isAcronym(v)) acronym.set(v, t.slug)
      else if (!phrase.has(v.toLowerCase())) phrase.set(v.toLowerCase(), t.slug)
    }
  const alt = (keys: string[]) => keys.sort((a, b) => b.length - a.length).map(escape).join('|')
  const rePhrase = phrase.size ? new RegExp(`${B}(${alt([...phrase.keys()])})(?:e?s)?${E}`, 'giu') : null
  const reAcronym = acronym.size ? new RegExp(`${B}(${alt([...acronym.keys()])})s?${E}`, 'gu') : null

  return (text) => {
    const hits: TermHit[] = []
    for (const [re, map, lower] of [
      [rePhrase, phrase, true],
      [reAcronym, acronym, false],
    ] as const) {
      if (!re) continue
      for (const m of text.matchAll(re)) {
        const slug = map.get(lower ? m[1]!.toLowerCase() : m[1]!)
        if (slug) hits.push({ slug, text: m[0], index: m.index! })
      }
    }
    // пересечения: раньше и длиннее — побеждает
    hits.sort((a, b) => a.index - b.index || b.text.length - a.text.length)
    const out: TermHit[] = []
    for (const h of hits) if (!out.length || h.index >= out.at(-1)!.index + out.at(-1)!.text.length) out.push(h)
    return out
  }
}
