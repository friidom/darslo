/**
 * Привязка заметок к тексту урока. Текст собирается из текстовых узлов DOM, пробелы схлопываются;
 * цитата ищется в склеенной строке, а map переводит позицию обратно в [узел, смещение].
 */

export const normalizeQuote = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Склеивает сегменты, схлопывая любые пробелы (в том числе на стыках) в один. map[i] = [сегмент, смещение] i-го символа. */
export function flattenText(segments: string[]): { text: string; map: [number, number][] } {
  let text = ''
  const map: [number, number][] = []
  segments.forEach((seg, si) => {
    for (let i = 0; i < seg.length; i++) {
      const ws = /\s/.test(seg[i]!)
      if (ws && (text === '' || text.endsWith(' '))) continue
      text += ws ? ' ' : seg[i]
      map.push([si, i])
    }
  })
  return { text, map }
}

/** Позиции всех (непересекающихся) вхождений цитаты. */
export function quoteOccurrences(text: string, quote: string): number[] {
  const out: number[] = []
  if (!quote) return out
  for (let i = text.indexOf(quote); i !== -1; i = text.indexOf(quote, i + quote.length)) out.push(i)
  return out
}

/** Где подсветить заметку: нужное по счёту вхождение, иначе первое; null — текст урока изменился. */
export function locateQuote(text: string, quote: string, occurrence: number): [number, number] | null {
  const q = normalizeQuote(quote)
  const all = quoteOccurrences(text, q)
  const at = all[occurrence] ?? all[0]
  return at === undefined ? null : [at, at + q.length]
}
