/**
 * PaletteGenerator.jsx
 * -----------------------------------------------------------------------------
 * Generates color-harmony palettes (complementary, analogous, triadic,
 * monochromatic) from the current color, and manages a persisted list of
 * user-created palettes (name, save, delete, copy-all).
 * -----------------------------------------------------------------------------
 */

import { useMemo, useState } from 'react'
import { rgbToHex } from '../utils/colorConverter.js'
import { SCHEMES } from '../utils/paletteGenerator.js'
import CopyButton from './CopyButton.jsx'
import { TrashIcon } from './Icons.jsx'

export default function PaletteGenerator({
  rgb,
  onApplyHex,
  palettes,
  onSavePalette,
  onRemovePalette,
}) {
  const [schemeId, setSchemeId] = useState('complementary')
  const [paletteName, setPaletteName] = useState('')

  const scheme = SCHEMES.find((s) => s.id === schemeId) || SCHEMES[0]

  // Regenerate the palette only when the scheme or the base color changes.
  const colors = useMemo(() => scheme.build(rgb).map(rgbToHex), [scheme, rgb])

  const handleSave = (event) => {
    event.preventDefault()
    if (!paletteName.trim()) return
    onSavePalette(paletteName, colors)
    setPaletteName('')
  }

  return (
    <section className="glass-card palette-gen" aria-labelledby="palette-title">
      <div className="section-head">
        <h2 id="palette-title" className="section-title">Palette Generator</h2>
        <p className="section-sub">Harmonies derived from the current color</p>
      </div>

      {/* Scheme selector */}
      <div className="scheme-tabs" role="tablist" aria-label="Color harmony type">
        {SCHEMES.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === schemeId}
            className={`scheme-tab ${s.id === schemeId ? 'is-active' : ''}`}
            onClick={() => setSchemeId(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Generated swatches */}
      <div className="scheme-swatches">
        {colors.map((colorHex, index) => (
          <div key={`${colorHex}-${index}`} className="scheme-swatch">
            <button
              type="button"
              className="scheme-swatch__btn"
              style={{ background: colorHex }}
              onClick={() => onApplyHex(colorHex)}
              aria-label={`Apply color ${colorHex}`}
              title={`Apply ${colorHex}`}
            />
            <span className="scheme-swatch__hex">{colorHex}</span>
          </div>
        ))}
      </div>

      {/* Save / copy palette */}
      <div className="palette-actions">
        <form className="palette-save-form" onSubmit={handleSave}>
          <input
            type="text"
            value={paletteName}
            onChange={(event) => setPaletteName(event.target.value)}
            placeholder="Palette name (e.g. Sunset)"
            aria-label="Palette name"
            maxLength={40}
          />
          <button
            type="submit"
            className="btn btn--accent btn--sm"
            disabled={!paletteName.trim()}
          >
            Save palette
          </button>
        </form>
        <CopyButton text={colors.join(', ')} label="Copy palette" />
      </div>

      {/* Persisted palettes */}
      {palettes.length > 0 && (
        <div className="saved-palettes">
          <h3 className="saved-palettes__title">Saved palettes ({palettes.length})</h3>
          <ul className="saved-palettes__list">
            {palettes.map((palette) => (
              <li key={palette.id} className="saved-palette">
                <div className="saved-palette__info">
                  <span className="saved-palette__name">{palette.name}</span>
                  <span className="saved-palette__swatches" aria-hidden="true">
                    {palette.colors.map((colorHex) => (
                      <button
                        key={colorHex}
                        type="button"
                        className="saved-palette__dot"
                        style={{ background: colorHex }}
                        onClick={() => onApplyHex(colorHex)}
                        aria-label={`Apply color ${colorHex}`}
                        title={`Apply ${colorHex}`}
                      />
                    ))}
                  </span>
                </div>
                <div className="saved-palette__actions">
                  <CopyButton
                    text={palette.colors.join(', ')}
                    iconOnly
                    ariaLabel={`Copy ${palette.name} palette`}
                  />
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => onRemovePalette(palette.id)}
                    aria-label={`Delete palette ${palette.name}`}
                    title="Delete palette"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
