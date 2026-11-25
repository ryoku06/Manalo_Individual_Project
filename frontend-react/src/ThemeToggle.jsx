import { useLayoutEffect, useState } from 'react'

const THEME_KEY = 'fruitcrop_theme'

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light' } catch { return 'light' }
  })

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(THEME_KEY, theme) } catch { /* Keep the theme active for this session. */ }
  }, [theme])

  const isDark = theme === 'dark'
  return <button className="theme-toggle" type="button" aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`} aria-pressed={isDark} onClick={() => setTheme(isDark ? 'light' : 'dark')}>
    <span className="theme-toggle-icon" aria-hidden="true">{isDark ? '☀' : '☾'}</span>
    <span className="theme-toggle-label">{isDark ? 'Light mode' : 'Dark mode'}</span>
  </button>
}
