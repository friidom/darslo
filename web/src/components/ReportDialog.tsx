import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useMutation } from '@tanstack/react-query'
import { Flag, X } from 'lucide-react'
import { post } from '../api.ts'
import { Button } from './ui.tsx'
import { tr } from '../i18n.ts'

type Target = { courseId: string; targetType: 'topic' | 'question' | 'term'; targetId: string; label: string }

/** «Сообщить об ошибке»: сообщение уходит команде (admin → /admin/reports). */
export function ReportDialog(t: Target) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const send = useMutation({
    mutationFn: () => post('/reports', { courseId: t.courseId, targetType: t.targetType, targetId: t.targetId, message }),
    onSuccess: () => setMessage(''),
  })

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) send.reset()
      }}
    >
      <Dialog.Trigger asChild>
        <Button variant="ghost" className="px-3 text-sm text-muted">
          <Flag size={16} aria-hidden /> {tr('Сообщить об ошибке')}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40" />
        <Dialog.Content className="fixed inset-x-3 bottom-3 z-50 rounded-lg bg-surface p-5 shadow-xl sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[28rem] sm:-translate-x-1/2 sm:-translate-y-1/2">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-lg font-semibold text-navy">{tr('Сообщить об ошибке')}</Dialog.Title>
            <Dialog.Close className="-m-1 rounded-md p-1 text-muted hover:text-ink" aria-label={tr('Закрыть')}>
              <X size={20} />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-1 text-sm text-muted">{t.label}</Dialog.Description>
          {send.isSuccess ? (
            <p className="mt-4 rounded-lg bg-success-soft px-4 py-3 text-[15px] text-success">{tr('Сохранено только в этом браузере: в статической версии отчёт команда не получит.')}</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send.mutate()
              }}
            >
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                maxLength={2000}
                required
                minLength={3}
                placeholder={tr('Что не так: опечатка, неточность, непонятное объяснение…')}
                aria-label={tr('Описание ошибки')}
                className="mt-4 w-full resize-y rounded-lg border border-divider px-3.5 py-3 text-[16px] outline-none focus:border-action"
              />
              {send.isError && <p className="mt-2 text-sm text-error">{send.error.message}</p>}
              <div className="mt-4 flex justify-end gap-2">
                <Dialog.Close asChild>
                  <Button variant="secondary">{tr('Отмена')}</Button>
                </Dialog.Close>
                <Button type="submit" disabled={send.isPending || message.trim().length < 3}>
                  {tr('Отправить')}
                </Button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
