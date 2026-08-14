/**
 * ColorPicker.jsx
 * -----------------------------------------------------------------------------
 * Custom color picker built from two controls:
 *
 *  1. Saturation / Value area — a 2D square rendered with layered CSS
 *     gradients (the classic HSV square). Dragging sets S and V; the handle is
 *     positioned via pointer coordinates (works with mouse, pen and touch).
 *     Keyboard: arrow keys move the handle in 1% steps (10% with Shift).
 *
 *  2. Hue slider — a native range input styled with a rainbow gradient track
 *     (native inputs already ship keyboard support, which we reuse).
 *
 *  Plus a native `<input type="color">` as an escape hatch (nice on mobile,
 *  where it opens the OS color dialog).
 * -----------------------------------------------------------------------------
 */

import { useCallback, useRef } from 'react'
import { clamp } from '../utils/colorConverter.js'

const HUE_GRADIENT =
  'linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))'

/* -------------------------------------------------------------------------- */
/* Saturation / Value square                                                   */
/* -------------------------------------------------------------------------- */

function SaturationValueArea({ h, s, v, onChange, onCommit }) {
  const areaRef = useRef(null)
  const draggingRef = useRef(false)

  /** Map a pointer position to S/V and push the update upwards. */
  const updateFromPointer = useCallback(
    (clientX, clientY) => {
      const rect = areaRef.current.getBoundingClientRect()
      const x = clamp((clientX - rect.left) / rect.width, 0, 1)
      const y = clamp((clientY - rect.top) / rect.height, 0, 1)
      onChange({
        h,
        s: Math.round(x * 100),
        v: Math.round((1 - y) * 100),
      })
    },
    [h, onChange]
  )

  const handlePointerDown = (event) => {
    draggingRef.current = true
    try {
      // Keep receiving pointermove events even when the pointer leaves the
      // element (essential for fast drags).
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* capture unavailable — moves outside the area will simply stop */
    }
    updateFromPointer(event.clientX, event.clientY)
  }

  const handlePointerMove = (event) => {
    if (draggingRef.current) updateFromPointer(event.clientX, event.clientY)
  }

  const endDrag = () => {
    if (!draggingRef.current) return
    draggingRef.current = false
    onCommit?.() // settle the color so it enters the recent history
  }

  /** Keyboard support: arrow keys nudge S (left/right) and V (up/down). */
  const handleKeyDown = (event) => {
    const step = event.shiftKey ? 10 : 1
    let nextS = s
    let nextV = v
    switch (event.key) {
      case 'ArrowRight':
        nextS = Math.min(100, s + step)
        break
      case 'ArrowLeft':
        nextS = Math.max(0, s - step)
        break
      case 'ArrowUp':
        nextV = Math.min(100, v + step)
        break
      case 'ArrowDown':
        nextV = Math.max(0, v - step)
        break
      default:
        return // let other keys behave normally
    }
    event.preventDefault()
    onChange({ h, s: nextS, v: nextV })
    onCommit?.()
  }

  return (
    <div
      ref={areaRef}
      className="sv-area"
      role="slider"
      tabIndex={0}
      aria-label="Saturation and value"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={s}
      aria-valuetext={`Saturation ${s}%, value ${v}%`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
      style={{
        background:
          'linear-gradient(to top, #000, transparent), ' +
          `linear-gradient(to right, #fff, hsl(${h}, 100%, 50%))`,
      }}
    >
      <div
        className="sv-area__handle"
        style={{ left: `${s}%`, top: `${100 - v}%` }}
        aria-hidden="true"
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* ColorPicker                                                                */
/* -------------------------------------------------------------------------- */

export default function ColorPicker({ hsv, hex, onChange, onCommit, onNativePick }) {
  const { h, s, v } = hsv

  const handleHueChange = (value) => onChange({ h: clamp(value, 0, 359), s, v })
  const handleHueRelease = () => onCommit?.()

  return (
    <section className="glass-card picker" aria-labelledby="picker-title">
      <div className="section-head">
        <h2 id="picker-title" className="section-title">Color Picker</h2>
      </div>

      <SaturationValueArea h={h} s={s} v={v} onChange={onChange} onCommit={onCommit} />

      <div className="picker__hue-row">
        <input
          type="range"
          className="hue-slider"
          min={0}
          max={359}
          step={1}
          value={h}
          onChange={(event) => handleHueChange(Number(event.target.value))}
          onPointerUp={handleHueRelease}
          onKeyUp={(event) => {
            if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) handleHueRelease()
          }}
          aria-label="Hue"
          aria-valuetext={`Hue ${h} degrees`}
          style={{ '--track': HUE_GRADIENT }}
        />
        <span className="picker__hue-value" aria-hidden="true">{h}°</span>
      </div>

      <div className="picker__native-row">
        <span className="picker__native-label" id="native-picker-label">
          System picker
        </span>
        <input
          type="color"
          className="native-picker"
          value={hex}
          onChange={(event) => onNativePick?.(event.target.value)}
          aria-labelledby="native-picker-label"
          title="Open the system color picker"
        />
      </div>
    </section>
  )
}
