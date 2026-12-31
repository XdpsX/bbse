import { useSyncExternalStore } from 'react'

export const THEMES = ['light', 'dark', 'system'] as const
export type Theme = (typeof THEMES)[number]

const STORAGE_KEY = 'bbse.theme'
const systemIsDark = window.matchMedia?.('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

function getTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY)
  return THEMES.find((theme) => theme === stored) ?? 'light'
}

export function setTheme(theme: Theme) {
  localStorage.setItem(STORAGE_KEY, theme)
  applyTheme()
  listeners.forEach((listener) => listener())
}

function applyTheme() {
  const theme = getTheme()
  const isDark = theme === 'dark' || (theme === 'system' && Boolean(systemIsDark?.matches))
  document.documentElement.classList.toggle('dark', isDark)
}

/** Applies the saved theme, and follows the operating system while the theme is "system". */
export function startTheme() {
  applyTheme()
  systemIsDark?.addEventListener('change', applyTheme)
}

export function useTheme(): Theme {
  return useSyncExternalStore((listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }, getTheme)
}
