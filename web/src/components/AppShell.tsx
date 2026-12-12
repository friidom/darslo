import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { FlaskConical, Moon, Sun } from 'lucide-react'
import { useMeta } from '../api.ts'
import { LANGS, setLang, tr, useLang, type Lang } from '../i18n.ts'
import { toggleTheme, useTheme } from '../theme.ts'
import { cx } from './ui.tsx'

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 rounded-md text-solid" aria-label={tr('Darslo — на главную')}>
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

function ThemeToggle() {
  const dark = useTheme() === 'dark'
  const label = dark ? tr('Светлая тема') : tr('Тёмная тема')
  return (
    <button type="button" onClick={toggleTheme} className="icon-btn" aria-label={label} title={label}>
      {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </button>
  )
}

function LangSwitch() {
  const lang = useLang()
  const pick = (l: Lang) => {
    // смена языка перемонтирует страницы (main.tsx) — незавершённая попытка экзамена/практики пропала бы
    if (l === lang || (document.querySelector('[data-unsaved]') && !confirm(tr('Сменить язык? Текущая попытка будет сброшена.')))) return
    setLang(l)
  }
  return (
    <div role="radiogroup" aria-label={tr('Язык интерфейса')} className="flex rounded-lg border border-divider p-0.5">
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          role="radio"
          aria-checked={lang === l.id}
          title={l.name}
          lang={l.id}
          onClick={() => pick(l.id)}
          className={cx(
            'min-h-8 min-w-9 rounded-md px-2 text-xs font-semibold tracking-wide transition-colors',
            lang === l.id ? 'bg-solid text-white' : 'text-muted hover:text-ink',
          )}
        >
          {l.short}
        </button>
      ))}
    </div>
  )
}

export function AppShell() {
  const meta = useMeta()
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        {tr('К содержанию')}
      </a>
      <header className="sticky top-0 z-30 border-b border-divider bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/" className="hidden rounded-md px-2 py-1.5 text-sm font-medium text-muted hover:text-ink sm:block">
              {tr('Мои курсы')}
            </Link>
            <NavLink
              to="/lab"
              className={({ isActive }) => cx('inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium hover:text-ink', isActive ? 'text-navy' : 'text-muted')}
            >
              <FlaskConical size={17} aria-hidden />
              <span className="max-sm:sr-only">{tr('Лаборатория')}</span>
            </NavLink>
            <ThemeToggle />
            <LangSwitch />
          </div>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <footer className="hidden border-t border-divider py-5 text-center text-xs text-muted sm:block">
        Darslo · {tr('контент')} {meta.data ? `v${meta.data.contentVersion}` : '—'}
        {meta.data?.mode === 'dev' && ` · ${tr('dev-сборка')}`}
      </footer>
      <ScrollRestoration />
    </div>
  )
}
