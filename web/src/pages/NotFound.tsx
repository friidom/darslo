import { ButtonLink } from '../components/ui.tsx'

export function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-navy">Страница не найдена</h1>
      <p className="mt-2 text-muted">Возможно, ссылка устарела или тема была переименована.</p>
      <ButtonLink to="/" className="mt-6">
        На главную
      </ButtonLink>
    </div>
  )
}
