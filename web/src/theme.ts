import { useSyncExternalStore } from 'react'

/**
 * Тема: светлая или тёмная. Без выбора пользователя — как в системе.
 * Выбор хранится в localStorage (darslo:theme). Атрибут data-theme на <html> ставится до первого рендера (main.tsx),
 * чтобы светлая тема не мигала перед тёмной.
 */
export type Theme = 'light' | 'dark'

const KEY = 'darslo:theme'
const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null
const listeners = new Set<() => void>()

function storedChoice(): Theme | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null // приватный режим: выбор не сохранится, тема — как в системе
  }
}

function apply() {
  document.documentElement.dataset.theme = storedChoice() ?? (media?.matches ? 'dark' : 'light')
  listeners.forEach((l) => l())
}

export function toggleTheme() {
  const next: Theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* только на этот сеанс */
  }
  apply()
}

export function initTheme() {
  apply()
  // без явного выбора следуем системе, в том числе когда её переключают на лету
  media?.addEventListener('change', () => {
    if (storedChoice() === null) apply()
  })
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => {
        listeners.delete(cb)
      }
    },
    () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'),
    () => 'light',
  )
}
