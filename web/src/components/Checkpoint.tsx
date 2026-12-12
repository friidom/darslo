import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Target } from 'lucide-react'
import type { PublicQuestion } from '@darslo/shared'
import { post, type Feedback } from '../api.ts'
import { isAnswered, QuestionView, toResponse, type Draft } from './QuestionView.tsx'
import { Button } from './ui.tsx'
import { tr } from '../i18n.ts'

/** Вопрос внутри урока: мгновенная проверка, результат идёт в прогресс темы. */
export function Checkpoint({ courseId, question }: { courseId: string; question: PublicQuestion }) {
  const qc = useQueryClient()
  const [draft, setDraft] = useState<Draft>({})
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const check = useMutation({
    mutationFn: (selfScore?: 0 | 0.5 | 1) =>
      post<Feedback>(`/courses/${courseId}/questions/${question.id}/check`, { response: toResponse(question, draft, selfScore) }),
    onSuccess: (f) => {
      setFeedback(f)
      qc.invalidateQueries({ queryKey: ['progress', courseId] })
    },
  })

  return (
    <section className="not-prose my-6 rounded-lg border border-action/20 bg-surface p-4 sm:p-5" aria-label={tr('Чекпоинт')}>
      <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-action">
        <Target size={16} aria-hidden /> {tr('Чекпоинт')}
      </p>
      <div className="text-base leading-normal">
        <QuestionView
          q={question}
          draft={draft}
          onDraft={setDraft}
          feedback={feedback}
          onSelfScore={(s) => check.mutate(s)}
          selfScoreBusy={check.isPending}
        />
      </div>
      {check.isError && <p className="mt-3 text-sm text-error">{check.error.message}</p>}
      <div className="mt-4 flex gap-2">
        {!feedback ? (
          <Button onClick={() => check.mutate(undefined)} disabled={!isAnswered(question, draft) || check.isPending}>
            {question.type === 'open' ? tr('Показать критерии') : tr('Проверить')}
          </Button>
        ) : (
          <Button
            variant="secondary"
            onClick={() => {
              setFeedback(null)
              setDraft({})
            }}
          >
            {tr('Ещё раз')}
          </Button>
        )}
      </div>
    </section>
  )
}
