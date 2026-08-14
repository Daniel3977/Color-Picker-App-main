/**
 * ThemeToggle.jsx
 * -----------------------------------------------------------------------------
 * Accessible dark/light mode switch. Rendered as a `role="switch"` button so
 * screen readers and assistive tech understand its on/off nature.
 * -----------------------------------------------------------------------------
 */

import { MoonIcon, SunIcon } from './Icons.jsx'

export default function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      className="theme-toggle"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={onToggle}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}
