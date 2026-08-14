/**
 * GradientGenerator.jsx
 * -----------------------------------------------------------------------------
 * Builds a two-color CSS linear gradient from the current color + a second
 * color, with an adjustable angle. Preview, generated CSS and copy.
 * -----------------------------------------------------------------------------
 */

import { useMemo, useState } from 'react'
import { rgbToHex } from '../utils/colorConverter.js'
import {
  buildLinearGradient,
  complementary,
  monochromatic,
} from '../utils/paletteGenerator.js'
import CopyButton from './CopyButton.jsx'

export default function GradientGenerator({ hex, rgb, onApplyHex }) {
  const [second, setSecond] = useState('#FFFFFF')
  const [angle, setAngle] = useState(135)

  const gradientCss = useMemo(() => buildLinearGradient([hex, second], angle), [hex, second, angle])

  // A few one-click "second color" presets derived from the current color.
  const presets = useMemo(() => {
    const shades = monochromatic(rgb)
    return [
      '#FFFFFF',
      '#000000',
      rgbToHex(complementary(rgb)[1]), // complement of the current color
      rgbToHex(shades[0]), // light shade
      rgbToHex(shades[shades.length - 1]), // dark shade
    ]
  }, [rgb])

  return (
    <section className="glass-card gradient-gen" aria-labelledby="gradient-title">
      <div className="section-head">
        <h2 id="gradient-title" className="section-title">Gradient Generator</h2>
      </div>

      <div
        className="gradient-preview"
        style={{ background: gradientCss }}
        role="img"
        aria-label={`Linear gradient at ${angle} degrees from ${hex} to ${second}`}
      />

      <div className="gradient-controls">
        <label className="gradient-control">
          <span className="gradient-control__label">Color A (current)</span>
          <input
            type="color"
            className="native-picker"
            value={hex}
            onChange={(event) => onApplyHex?.(event.target.value)}
            aria-label="Gradient color A (updates the current color)"
          />
        </label>

        <label className="gradient-control">
          <span className="gradient-control__label">Color B</span>
          <input
            type="color"
            className="native-picker"
            value={second}
            onChange={(event) => setSecond(event.target.value)}
            aria-label="Gradient color B"
          />
        </label>

        <label className="gradient-control gradient-control--angle">
          <span className="gradient-control__label">
            Angle <strong>{angle}°</strong>
          </span>
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={angle}
            onChange={(event) => setAngle(Number(event.target.value))}
            aria-label="Gradient angle"
          />
        </label>
      </div>

      <div className="preset-row" role="group" aria-label="Quick second colors">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            className={`preset-dot ${preset === second ? 'is-active' : ''}`}
            style={{ background: preset }}
            onClick={() => setSecond(preset)}
            aria-label={`Use ${preset} as the second gradient color`}
            aria-pressed={preset === second}
            title={preset}
          />
        ))}
      </div>

      <div className="code-block">
        <div className="code-block__head">
          <span className="code-block__label">CSS</span>
          <CopyButton text={gradientCss} label="Copy CSS" />
        </div>
        <pre><code>{gradientCss};</code></pre>
      </div>
    </section>
  )
}
