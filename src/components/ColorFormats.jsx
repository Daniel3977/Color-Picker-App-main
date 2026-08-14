/**
 * ColorFormats.jsx
 * -----------------------------------------------------------------------------
 * Manual color editing:
 *   - free-form HEX input (validates, rejects invalid codes)
 *   - RGB sliders + numeric fields, each with a live gradient track
 *   - HSL sliders + numeric fields, each with a live gradient track
 *
 * All controls are "dumb" — they emit values upward via the callback props and
 * receive authoritative values downward, so every format stays in sync
 * regardless of which control the user touched last.
 * -----------------------------------------------------------------------------
 */

import { useEffect, useState } from 'react'
import { clamp, clampInt, formatHsl, formatRgb, isValidHex } from '../utils/colorConverter.js'
import CopyButton from './CopyButton.jsx'

const HUE_GRADIENT =
  'linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))'

/* -------------------------------------------------------------------------- */
/* HEX input                                                                   */
/* -------------------------------------------------------------------------- */

function HexInput({ value, onCommit }) {
  const [draft, setDraft] = useState(value.replace('#', ''))
  const [focused, setFocused] = useState(false)
  const [blurred, setBlurred] = useState(false)

  // Keep the draft in sync when the color changes from elsewhere,
  // but never while the user is actively typing.
  useEffect(() => {
    if (!focused) setDraft(value.replace('#', ''))
  }, [value, focused])

  const handleChange = (event) => {
    // Only hex characters are allowed; cap at 6 digits.
    const cleaned = event.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6)
    setDraft(cleaned)
    setBlurred(false)
    // Commit as soon as the value is a complete, valid hex code.
    if (cleaned.length === 3 || cleaned.length === 6) onCommit(`#${cleaned}`)
  }

  const handleBlur = () => {
    setFocused(false)
    setBlurred(true)
  }

  const invalid = blurred && draft.length > 0 && !isValidHex(draft)

  return (
    <div className="hex-field">
      <label htmlFor="hex-input" className="sr-only">HEX color code</label>
      <div className={`hex-input-wrap ${invalid ? 'is-invalid' : ''}`}>
        <span className="hex-input-wrap__hash" aria-hidden="true">#</span>
        <input
          id="hex-input"
          type="text"
          value={draft}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          spellCheck={false}
          autoComplete="off"
          placeholder="3B82F6"
          aria-invalid={invalid}
          aria-describedby={invalid ? 'hex-error' : undefined}
        />
      </div>
      {invalid && (
        <p id="hex-error" className="form-error" role="alert">
          Invalid hex code — use 3 or 6 hex digits, e.g. #3B82F6.
        </p>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Channel slider (label + range + numeric field)                              */
/* -------------------------------------------------------------------------- */

function ChannelSlider({ label, min, max, value, gradient, onChange, onCommit, ariaLabel }) {
  const commitKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown']

  // The numeric field keeps a local draft while focused so the user can clear
  // it and type a new value without it snapping back (a common annoyance with
  // fully controlled number inputs). It syncs from props once focus is lost.
  const [draft, setDraft] = useState(String(value))
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) setDraft(String(value))
  }, [value, focused])

  /** Parse + clamp the draft and push it up; then commit to history. */
  const commitDraft = () => {
    const numeric = parseInt(draft, 10)
    if (!Number.isNaN(numeric)) onChange(clampInt(numeric, min, max))
    onCommit?.()
  }

  return (
    <div className="channel">
      <span className="channel__label">{label}</span>
      <input
        type="range"
        className="channel__range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(event) => onChange(clampInt(Number(event.target.value), min, max))}
        onPointerUp={onCommit}
        onKeyUp={(event) => {
          if (commitKeys.includes(event.key)) onCommit?.()
        }}
        aria-label={ariaLabel || `${label} slider`}
        aria-valuetext={`${value}`}
        style={{ '--track': gradient }}
      />
      <input
        type="number"
        className="channel__number"
        min={min}
        max={max}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false)
          commitDraft()
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
        aria-label={ariaLabel ? `${ariaLabel} numeric value` : `${label} numeric value`}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* ColorFormats                                                                */
/* -------------------------------------------------------------------------- */

export default function ColorFormats({ hex, rgb, hsl, onHexChange, onRgbChange, onHslChange, onCommit }) {
  return (
    <section className="glass-card formats" aria-labelledby="formats-title">
      <div className="section-head">
        <h2 id="formats-title" className="section-title">Color Formats</h2>
        <CopyButton text={hex} label="Copy HEX" />
      </div>

      <HexInput value={hex} onCommit={onHexChange} />

      {/* ---- RGB group ---- */}
      <div className="format-group">
        <h3 className="format-group__title">RGB</h3>
        <ChannelSlider
          label="R"
          min={0}
          max={255}
          value={rgb.r}
          gradient={`linear-gradient(to right, rgb(0, ${rgb.g}, ${rgb.b}), rgb(255, ${rgb.g}, ${rgb.b}))`}
          onChange={(r) => onRgbChange({ ...rgb, r })}
          onCommit={onCommit}
          ariaLabel="Red channel"
        />
        <ChannelSlider
          label="G"
          min={0}
          max={255}
          value={rgb.g}
          gradient={`linear-gradient(to right, rgb(${rgb.r}, 0, ${rgb.b}), rgb(${rgb.r}, 255, ${rgb.b}))`}
          onChange={(g) => onRgbChange({ ...rgb, g })}
          onCommit={onCommit}
          ariaLabel="Green channel"
        />
        <ChannelSlider
          label="B"
          min={0}
          max={255}
          value={rgb.b}
          gradient={`linear-gradient(to right, rgb(${rgb.r}, ${rgb.g}, 0), rgb(${rgb.r}, ${rgb.g}, 255))`}
          onChange={(b) => onRgbChange({ ...rgb, b })}
          onCommit={onCommit}
          ariaLabel="Blue channel"
        />
        <div className="format-value">
          <code>{formatRgb(rgb)}</code>
          <CopyButton text={formatRgb(rgb)} iconOnly ariaLabel={`Copy ${formatRgb(rgb)}`} />
        </div>
      </div>

      {/* ---- HSL group ---- */}
      <div className="format-group">
        <h3 className="format-group__title">HSL</h3>
        <ChannelSlider
          label="H"
          min={0}
          max={359}
          value={hsl.h}
          gradient={HUE_GRADIENT}
          onChange={(h) => onHslChange({ ...hsl, h })}
          onCommit={onCommit}
          ariaLabel="Hue channel"
        />
        <ChannelSlider
          label="S"
          min={0}
          max={100}
          value={hsl.s}
          gradient={`linear-gradient(to right, hsl(${hsl.h}, 0%, ${hsl.l}%), hsl(${hsl.h}, 100%, ${hsl.l}%))`}
          onChange={(s) => onHslChange({ ...hsl, s })}
          onCommit={onCommit}
          ariaLabel="Saturation channel"
        />
        <ChannelSlider
          label="L"
          min={0}
          max={100}
          value={hsl.l}
          gradient={`linear-gradient(to right, hsl(${hsl.h}, ${hsl.s}%, 0%), hsl(${hsl.h}, ${hsl.s}%, 50%), hsl(${hsl.h}, ${hsl.s}%, 100%))`}
          onChange={(l) => onHslChange({ ...hsl, l })}
          onCommit={onCommit}
          ariaLabel="Lightness channel"
        />
        <div className="format-value">
          <code>{formatHsl(hsl)}</code>
          <CopyButton text={formatHsl(hsl)} iconOnly ariaLabel={`Copy ${formatHsl(hsl)}`} />
        </div>
      </div>

      <p className="formats__hint">
        Tip: every format updates the others in real time — drag a slider or type a value.
      </p>
    </section>
  )
}
