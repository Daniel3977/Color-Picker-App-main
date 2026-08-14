/**
 * Header.jsx
 * -----------------------------------------------------------------------------
 * App header: brand mark, title, random-color button and the theme toggle.
 * -----------------------------------------------------------------------------
 */

import ThemeToggle from './ThemeToggle.jsx'
import { DicesIcon, PaletteIcon } from './Icons.jsx'

export default function Header({ theme, onToggleTheme, onRandom }) {
  return (
    <header className="header">
      <div className="header__brand">
        <span className="header__logo" aria-hidden="true">
          <PaletteIcon />
        </span>
        <div className="header__titles">
          <h1 className="header__title">Chroma Lab</h1>
          <p className="header__subtitle">A modern color picker &amp; palette studio</p>
        </div>
      </div>

      <div className="header__actions">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={onRandom}
          aria-label="Generate a random color"
          title="Generate a random color"
        >
          <DicesIcon />
          <span>Random</span>
        </button>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  )
}
