/**
 * Пошаговая диаграмма — блок ```mermaid-steps <подпись>```.
 * Строки до первого шага — общая основа (тип диаграммы, узлы, связи).
 * `%% step: пояснение` — шаг = основа + строки этого шага (обычно `class …` и `linkStyle …`).
 * `%% step+: пояснение` — то же, но строки предыдущего шага сохраняются (для наращивания sequence-диаграмм).
 * `%%` — комментарий Mermaid, поэтому блок читается и как обычный Mermaid.
 */
export type DiagramStep = { narration: string; code: string }

export function parseSteps(src: string): DiagramStep[] {
  const base: string[] = []
  const raw: { narration: string; keep: boolean; lines: string[] }[] = []
  for (const line of src.split('\n')) {
    const m = /^\s*%%\s*step(\+?):\s*(.*)$/.exec(line)
    if (m) raw.push({ narration: m[2]!.trim(), keep: m[1] === '+', lines: [] })
    else (raw.at(-1)?.lines ?? base).push(line)
  }
  const out: DiagramStep[] = []
  let prev: string[] = []
  for (const s of raw) {
    const own = s.keep ? [...prev, ...s.lines] : s.lines
    out.push({ narration: s.narration, code: [...base, ...own].join('\n').trim() })
    prev = own
  }
  return out
}

/** Ошибки структуры для content:build: пусто → блок корректен. */
export function stepsProblems(src: string): string[] {
  const steps = parseSteps(src)
  const p: string[] = []
  if (steps.length < 2) p.push('нужно минимум 2 шага (`%% step: …`)')
  steps.forEach((s, i) => {
    if (!s.narration) p.push(`шаг ${i + 1}: нет пояснения`)
    if (!s.code) p.push(`шаг ${i + 1}: нет кода диаграммы`)
  })
  return p
}
