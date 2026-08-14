/**
 * ColorBlindSim.jsx
 * -----------------------------------------------------------------------------
 * Shows the current color as it roughly appears to people with the three most
 * common color-vision deficiencies (protanopia, deuteranopia, tritanopia).
 * -----------------------------------------------------------------------------
 */

import { useMemo } from 'react'
import { rgbToHex } from '../utils/colorConverter.js'
import { simulateColorBlindness } from '../utils/accessibility.js'

const VARIANT_TYPES = [
  { id: 'normal', label: 'Normal vision' },
  { id: 'protanopia', label: 'Protanopia (red-blind)' },
  { id: 'deuteranopia', label: 'Deuteranopia (green-blind)' },
  { id: 'tritanopia', label: 'Tritanopia (blue-blind)' },
]

export default function ColorBlindSim({ rgb }) {
  const variants = useMemo(
    () =>
      VARIANT_TYPES.map((type) => ({
        ...type,
        hex:
          type.id === 'normal'
            ? rgbToHex(rgb)
            : rgbToHex(simulateColorBlindness(rgb, type.id)),
      })),
    [rgb]
  )

  return (
    <section className="glass-card colorblind" aria-labelledby="colorblind-title">
      <div className="section-head">
        <h2 id="colorblind-title" className="section-title">Color Vision Simulation</h2>
        <p className="section-sub">Approximate preview — for reference only</p>
      </div>

      <ul className="cb-grid">
        {variants.map((variant) => (
          <li key={variant.id} className="cb-item">
            <span
              className="cb-item__swatch"
              style={{ background: variant.hex }}
              role="img"
              aria-label={`${variant.label} approximation ${variant.hex}`}
            />
            <div className="cb-item__meta">
              <span className="cb-item__label">{variant.label}</span>
              <code className="cb-item__hex">{variant.hex}</code>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
