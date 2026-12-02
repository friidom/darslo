export type Mastery = 'not_started' | 'studied' | 'proficient' | 'mastered'

/**
 * Уровень владения темой по последним ответам (score 0 / 0.5 / 1).
 * Proficient: ≥70% из последних 10, минимум 4 ответа. Mastered: ≥85%, минимум 6.
 */
export function topicMastery(scores: number[], read: boolean): Mastery {
  const last = scores.slice(-10)
  const avg = last.length ? last.reduce((a, b) => a + b, 0) / last.length : 0
  if (last.length >= 6 && avg >= 0.85) return 'mastered'
  if (last.length >= 4 && avg >= 0.7) return 'proficient'
  if (read || last.length > 0) return 'studied'
  return 'not_started'
}

/** Готовность = доля confirmed-тем экзамена на уровне proficient+. null — подтверждённых тем нет. */
export function readiness(
  topics: { examStatus: string; mastery: Mastery }[],
): number | null {
  const confirmed = topics.filter((t) => t.examStatus === 'confirmed')
  if (!confirmed.length) return null
  const ready = confirmed.filter((t) => t.mastery === 'proficient' || t.mastery === 'mastered')
  return ready.length / confirmed.length
}
