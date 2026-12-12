import { ButtonLink } from '../components/ui.tsx'
import { tr } from '../i18n.ts'

export function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-navy">{tr('Страница не найдена')}</h1>
      <p className="mt-2 text-muted">{tr('Возможно, ссылка устарела или тема была переименована.')}</p>
      <ButtonLink to="/" className="mt-6">
        {tr('На главную')}
      </ButtonLink>
    </div>
  )
}
