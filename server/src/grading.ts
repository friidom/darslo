import type { Question } from '@darslo/shared'
import { z } from 'zod'
import { HttpError, parse } from './http.ts'

const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/ё/g, 'е')
const asNumber = (s: string) => {
  const n = Number(s.trim().replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

/** Ответ клиента по типу вопроса. */
const Responses = {
  single: z.object({ choice: z.string().max(20) }),
  multi: z.object({ choices: z.array(z.string().max(20)).max(20) }),
  fill: z.object({ text: z.string().max(500) }),
  open: z.object({ text: z.string().max(10_000), selfScore: z.union([z.literal(0), z.literal(0.5), z.literal(1)]).optional() }),
}

export type Graded = { score: number | null; response: unknown }

/** 0 / 0.5 / 1. null — развёрнутый ответ без самооценки (пока не оценён). */
export function grade(q: Question, raw: unknown): Graded {
  switch (q.type) {
    case 'single': {
      const r = parse(Responses.single, raw)
      return { score: r.choice === q.answer ? 1 : 0, response: r }
    }
    case 'tf': {
      const r = parse(Responses.single, raw)
      return { score: r.choice === (q.answer ? 'true' : 'false') ? 1 : 0, response: r }
    }
    case 'multi': {
      const r = parse(Responses.multi, raw)
      const picked = new Set(r.choices)
      const right = new Set(q.answer)
      const wrong = [...picked].some((c) => !right.has(c))
      const hits = [...picked].filter((c) => right.has(c)).length
      const score = !wrong && hits === right.size ? 1 : !wrong && hits > 0 ? 0.5 : 0
      return { score, response: r }
    }
    case 'fill': {
      const r = parse(Responses.fill, raw)
      const given = normalize(r.text)
      const num = asNumber(given)
      const ok = q.answer.some((a) => {
        const target = asNumber(a)
        if (num !== null && target !== null) return Math.abs(num - target) <= (q.tolerance ?? 0)
        return normalize(a) === given
      })
      return { score: ok ? 1 : 0, response: r }
    }
    case 'open': {
      const r = parse(Responses.open, raw)
      return { score: r.selfScore ?? null, response: r }
    }
    default:
      throw new HttpError(400, 'неизвестный тип вопроса')
  }
}

/** Правильный ответ и разбор — показываются после ответа (практика) или после попытки (экзамен). */
export function solution(q: Question) {
  switch (q.type) {
    case 'tf':
      return { answer: q.answer ? 'true' : 'false', explanation: q.explanation }
    case 'single':
    case 'multi':
    case 'fill':
      return { answer: q.answer, explanation: q.explanation }
    case 'open':
      return { rubric: q.rubric, sampleAnswer: q.sampleAnswer, explanation: q.explanation }
  }
}
