import type { DocKind } from '@darslo/shared'

/**
 * Предварительная классификация документа по имени файла и первым страницам.
 * Это только подсказка: тип подтверждает человек (kindConfirmed: true в manifest).
 */
const RULES: [DocKind, RegExp[]][] = [
  [
    'exam-requirements',
    [
      /exam(ination)?[\s_-]*(requirements|topics|questions|guide)/i,
      /требовани[яй]\s+к\s+(экзамен|зач[её]т)/i,
      /(вопросы|темы)\s+(к|для)\s+(экзамен|зач[её]т)/i,
      /imtihon\s+(savollari|talablari|mavzulari)/i,
    ],
  ],
  [
    'syllabus',
    [
      /syllab/i,
      /силлабус|рабочая\s+программа|учебная\s+программа/i,
      /sillabus|o['ʻ‘’]?quv\s+dasturi|ishchi\s+dastur/i,
      /course\s+(outline|description)|learning\s+outcomes/i,
    ],
  ],
  [
    'past-exam',
    [/(past|previous|sample|old)[\s_-]*(exam|paper|final)/i, /экзаменационн\S*\s+билет|билет\s*№/i, /midterm|final[\s_-]*(test|exam)[\s_-]*20\d\d/i],
  ],
  ['lab', [/\blab(oratory)?[\s_-]*(work|\d|report|manual)?\b/i, /лабораторн/i, /laboratoriya/i]],
  ['assignment', [/assignment|homework|problem[\s_-]*set/i, /домашн\S*\s+задани|задани[ея]\s*№/i, /topshiriq/i]],
  ['lecture', [/lecture|лекци[яи]|ma['ʻ‘’]?ruza/i]],
  ['textbook', [/textbook|chapter\s+\d|учебник|глава\s+\d|darslik/i]],
]

export type Classification = { kind: DocKind; confidence: number; signals: string[] }

export function classify(fileName: string, firstText: string, mime: string): Classification {
  const head = firstText.slice(0, 4000)
  let best: Classification = { kind: 'other', confidence: 0.2, signals: [] }
  let bestScore = 0
  for (const [kind, patterns] of RULES) {
    let score = 0
    const signals: string[] = []
    for (const re of patterns) {
      if (re.test(fileName)) {
        score += 2
        signals.push(`имя файла ~ ${re.source.slice(0, 30)}`)
      } else if (re.test(head)) {
        score += 1
        signals.push(`текст ~ ${re.source.slice(0, 30)}`)
      }
    }
    if (score > bestScore) {
      bestScore = score
      best = { kind, confidence: Math.min(0.9, 0.4 + 0.15 * score), signals }
    }
  }
  if (bestScore === 0 && mime.includes('presentation')) return { kind: 'slides', confidence: 0.5, signals: ['формат PPTX'] }
  return best
}
