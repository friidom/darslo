import { Link, Outlet, ScrollRestoration } from 'react-router'
import { useMeta } from '../api.ts'

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 rounded-md text-navy" aria-label="Darslo — на главную">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="8" fill="currentColor" />
        <circle cx="14" cy="18.5" r="5.5" fill="none" stroke="#fff" strokeWidth="3" />
        <path d="M19.5 8v16" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <circle cx="25" cy="8" r="2.5" fill="#7FB2EA" />
      </svg>
      <span className="text-[19px] font-semibold tracking-tight">Darslo</span>
    </Link>
  )
}

export function AppShell() {
  const meta = useMeta()
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        К содержанию
      </a>
      <header className="sticky top-0 z-30 border-b border-divider bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Link to="/" className="rounded-md px-2 py-1.5 text-sm font-medium text-muted hover:text-ink">
            Мои курсы
          </Link>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <footer className="hidden border-t border-divider py-5 text-center text-xs text-muted sm:block">
        Darslo · контент {meta.data ? `v${meta.data.contentVersion}` : '—'}
        {meta.data?.mode === 'dev' && ' · dev-сборка: видны черновики'}
      </footer>
      <ScrollRestoration />
    </div>
  )
}
