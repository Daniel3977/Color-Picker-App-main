/**
 * ColorPreview.jsx
 * -----------------------------------------------------------------------------
 * The live-preview card. Shows the current color on a large animated stage,
 * exposes HEX / RGB / HSL values, and runs the WCAG 2.1 analysis:
 * relative luminance, contrast vs white/black and AA/AAA ratings.
 * -----------------------------------------------------------------------------
 */

import { useMemo } from 'react'
import { formatHsl, formatRgb } from '../utils/colorConverter.js'
import {
  bestTextColor,
  contrastRatio,
  relativeLuminance,
  wcagLevel,
} from '../utils/accessibility.js'
import CopyButton from './CopyButton.jsx'
import { HeartIcon } from './Icons.jsx'

const WHITE = { r: 255, g: 255, b: 255 }
const BLACK = { r: 0, g: 0, b: 0 }

export default function ColorPreview({ hex, rgb, hsl, isSaved, onToggleSave }) {
  // ----- WCAG calculations (memoized on the current rgb) ---------------------
  const luminance = useMemo(() => relativeLuminance(rgb), [rgb])
  const contrastWhite = useMemo(() => contrastRatio(rgb, WHITE), [rgb])
  const contrastBlack = useMemo(() => contrastRatio(rgb, BLACK), [rgb])
  const textColor = useMemo(() => bestTextColor(rgb), [rgb])
  const textLabel = textColor === '#FFFFFF' ? 'White' : 'Black'

  // One row per candidate background; AA/AAA rating for large & normal text.
  const rows = [
    {
      background: 'On white',
      large: wcagLevel(contrastWhite, true),
      normal: wcagLevel(contrastWhite, false),
    },
    {
      background: 'On black',
      large: wcagLevel(contrastBlack, true),
      normal: wcagLevel(contrastBlack, false),
    },
  ]

  return (
    <section className="glass-card color-preview" aria-labelledby="preview-title">
      <div className="section-head">
        <div>
          <h2 id="preview-title" className="section-title">Live Preview</h2>
          <p className="section-sub">Contrast &amp; WCAG analysis for the current color</p>
        </div>
        <button
          type="button"
          className={`btn ${isSaved ? 'btn--saved' : 'btn--accent'}`}
          onClick={onToggleSave}
          aria-pressed={isSaved}
        >
          <HeartIcon filled={isSaved} />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      {/* Animated color stage — text auto-switches to the best-contrast color. */}
      <div
        className="preview-stage"
        style={{ background: hex, color: textColor, '--glow': hex }}
      >
        <span className="preview-stage__eyebrow">Current color</span>
        <strong className="preview-stage__hex">{hex}</strong>
        <span className="preview-stage__hint">{formatRgb(rgb)}</span>
        <CopyButton
          text={hex}
          iconOnly
          ariaLabel={`Copy ${hex}`}
          className="preview-stage__copy"
        />
      </div>

      {/* Brightness metrics */}
      <div className="preview-meta">
        <div className="meta-item">
          <span className="meta-item__label">Relative luminance</span>
          <strong>{luminance.toFixed(3)}</strong>
        </div>
        <div className="meta-item">
          <span className="meta-item__label">Contrast vs white</span>
          <strong>{contrastWhite.toFixed(2)} : 1</strong>
        </div>
        <div className="meta-item">
          <span className="meta-item__label">Contrast vs black</span>
          <strong>{contrastBlack.toFixed(2)} : 1</strong>
        </div>
      </div>

      {/* WCAG ratings */}
      <div className="wcag">
        <table className="wcag__table">
          <caption className="sr-only">
            WCAG 2.1 contrast ratings for this color on white and black backgrounds
          </caption>
          <thead>
            <tr>
              <th scope="col">Background</th>
              <th scope="col">Large text</th>
              <th scope="col">Normal text</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.background}>
                <th scope="row">{row.background}</th>
                <td className={`wcag-badge ${row.large === 'Fail' ? 'is-fail' : 'is-pass'}`}>
                  {row.large}
                </td>
                <td className={`wcag-badge ${row.normal === 'Fail' ? 'is-fail' : 'is-pass'}`}>
                  {row.normal}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="wcag__note">
          WCAG 2.1: large text ≥ 3:1 (AA) / ≥ 4.5:1 (AAA) · normal text ≥ 4.5:1 (AA) / ≥ 7:1
          (AAA).
        </p>
      </div>

      {/* Real-world samples */}
      <div className="preview-samples">
        <div className="sample sample--on-color" style={{ background: hex, color: textColor }}>
          <strong className="sample__glyph">Aa</strong>
          <span className="sample__caption">{textLabel} text on color</span>
        </div>
        <div className="sample sample--on-white" style={{ color: hex }}>
          <strong className="sample__glyph">Aa</strong>
          <span className="sample__caption">Color on white</span>
        </div>
        <div className="sample sample--on-black" style={{ color: hex, background: '#0b1020' }}>
          <strong className="sample__glyph">Aa</strong>
          <span className="sample__caption">Color on black</span>
        </div>
      </div>

      {/* Quick-copy chips */}
      <div className="preview-copies">
        <CopyButton text={hex} label={hex} ariaLabel={`Copy ${hex}`} />
        <CopyButton text={formatRgb(rgb)} label={formatRgb(rgb)} ariaLabel={`Copy ${formatRgb(rgb)}`} />
        <CopyButton text={formatHsl(hsl)} label={formatHsl(hsl)} ariaLabel={`Copy ${formatHsl(hsl)}`} />
      </div>
    </section>
  )
}
