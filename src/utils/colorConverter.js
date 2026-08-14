/**
 * colorConverter.js
 * -----------------------------------------------------------------------------
 * Pure, framework-agnostic color conversion & formatting utilities.
 *
 * Everything here is a side-effect free function so it is trivial to unit test
 * (see /tests/converters.test.mjs) and safe to call from useMemo/useCallback.
 *
 * Conventions:
 *   - RGB objects are `{ r, g, b }` with integer channels 0–255.
 *   - HSL objects are `{ h, s, l }` with h ∈ [0, 360) and s/l ∈ [0, 100].
 *   - HSV objects are `{ h, s, v }` with h ∈ [0, 360) and s/v ∈ [0, 100].
 *   - HEX strings are normalized to 6-digit uppercase with a leading `#`.
 * -----------------------------------------------------------------------------
 */

/* -------------------------------------------------------------------------- */
/* Small helpers                                                               */
/* -------------------------------------------------------------------------- */

/** Clamp a number between min and max (defaults to 0–255 for RGB channels). */
export const clamp = (value, min = 0, max = 255) =>
  Math.min(max, Math.max(min, value))

/** Clamp and round a number to an integer. */
export const clampInt = (value, min, max) => Math.round(clamp(value, min, max))

/** Convert a single byte (0–255) to a two-character lowercase hex string. */
const toHexByte = (n) => clampInt(n, 0, 255).toString(16).padStart(2, '0')

/* -------------------------------------------------------------------------- */
/* HEX                                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Validate a hex string. Accepts `#`-prefixed or bare, 3 or 6 digits,
 * case-insensitive (e.g. "#f00", "3B82F6", "#3b82f6").
 */
export function isValidHex(value) {
  if (typeof value !== 'string') return false
  return /^#?[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(value.trim())
}

/**
 * Parse a hex string into an RGB object.
 * Returns `null` when the input is not a valid hex color.
 */
export function hexToRgb(hex) {
  if (typeof hex !== 'string') return null
  let value = hex.trim().replace(/^#/, '')
  if (value.length === 3) {
    // Expand shorthand "#f0a" -> "ff00aa"
    value = value
      .split('')
      .map((ch) => ch + ch)
      .join('')
  }
  if (!/^[0-9a-fA-F]{6}$/.test(value)) return null
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  }
}

/** Convert an RGB object to a normalized uppercase hex string like "#3B82F6". */
export function rgbToHex({ r, g, b }) {
  return `#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}`.toUpperCase()
}

/* -------------------------------------------------------------------------- */
/* HSL                                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Convert RGB (0–255 integers) to HSL.
 * h ∈ [0, 360), s ∈ [0, 100], l ∈ [0, 100] (all rounded for display).
 */
export function rgbToHsl({ r, g, b }) {
  const rn = clampInt(r, 0, 255) / 255
  const gn = clampInt(g, 0, 255) / 255
  const bn = clampInt(b, 0, 255) / 255

  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const delta = max - min

  const l = (max + min) / 2

  let h = 0
  let s = 0

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min)

    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0)
        break
      case gn:
        h = (bn - rn) / delta + 2
        break
      default:
        h = (rn - gn) / delta + 4
    }
    h /= 6
  }

  // Rounding can produce 360; normalize back into [0, 360).
  return { h: Math.round(h * 360) % 360, s: Math.round(s * 100), l: Math.round(l * 100) }
}

/** Helper used by hslToRgb — converts a hue segment into an RGB channel. */
function hue2rgb(p, q, t) {
  if (t < 0) t += 1
  if (t > 1) t -= 1
  if (t < 1 / 6) return p + (q - p) * 6 * t
  if (t < 1 / 2) return q
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
  return p
}

/** Convert HSL (h ∈ [0, 360), s/l ∈ [0, 100]) to an RGB object. */
export function hslToRgb({ h, s, l }) {
  const hn = ((h % 360) + 360) % 360 / 360
  const sn = clamp(s, 0, 100) / 100
  const ln = clamp(l, 0, 100) / 100

  if (sn === 0) {
    const gray = Math.round(ln * 255)
    return { r: gray, g: gray, b: gray }
  }

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn
  const p = 2 * ln - q

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  }
}

/* -------------------------------------------------------------------------- */
/* HSV (used by the saturation/value area of the picker)                       */
/* -------------------------------------------------------------------------- */

/** Convert RGB to HSV. h ∈ [0, 360), s/v ∈ [0, 100]. */
export function rgbToHsv({ r, g, b }) {
  const rn = clampInt(r, 0, 255) / 255
  const gn = clampInt(g, 0, 255) / 255
  const bn = clampInt(b, 0, 255) / 255

  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const delta = max - min

  let h = 0
  if (delta !== 0) {
    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0)
        break
      case gn:
        h = (bn - rn) / delta + 2
        break
      default:
        h = (rn - gn) / delta + 4
    }
    h /= 6
  }

  return {
    h: Math.round(h * 360) % 360,
    s: max === 0 ? 0 : Math.round((delta / max) * 100),
    v: Math.round(max * 100),
  }
}

/** Convert HSV (h ∈ [0, 360), s/v ∈ [0, 100]) to an RGB object. */
export function hsvToRgb({ h, s, v }) {
  const hn = (((h % 360) + 360) % 360) / 360
  const sn = clamp(s, 0, 100) / 100
  const vn = clamp(v, 0, 100) / 100

  const i = Math.floor(hn * 6)
  const f = hn * 6 - i
  const p = vn * (1 - sn)
  const q = vn * (1 - f * sn)
  const t = vn * (1 - (1 - f) * sn)

  let r = vn
  let g = t
  let b = p
  switch (i % 6) {
    case 0:
      r = vn; g = t; b = p
      break
    case 1:
      r = q; g = vn; b = p
      break
    case 2:
      r = p; g = vn; b = t
      break
    case 3:
      r = p; g = q; b = vn
      break
    case 4:
      r = t; g = p; b = vn
      break
    default:
      r = vn; g = p; b = q
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  }
}

/* -------------------------------------------------------------------------- */
/* Formatting                                                                  */
/* -------------------------------------------------------------------------- */

/** Format an RGB object as a CSS `rgb(r, g, b)` string. */
export function formatRgb({ r, g, b }) {
  return `rgb(${clampInt(r, 0, 255)}, ${clampInt(g, 0, 255)}, ${clampInt(b, 0, 255)})`
}

/** Format an HSL object as a CSS `hsl(h, s%, l%)` string. */
export function formatHsl({ h, s, l }) {
  const hn = ((h % 360) + 360) % 360
  return `hsl(${hn}, ${clamp(s, 0, 100)}%, ${clamp(l, 0, 100)}%)`
}

/* -------------------------------------------------------------------------- */
/* Loose text input parsing                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Try to parse a free-form color string typed by a user.
 * Accepts hex (#RGB / #RRGGBB), `rgb(...)` and `hsl(...)` (with or without
 * the `a` suffix — the alpha channel is ignored). Returns an RGB object or
 * `null` when nothing could be parsed.
 */
export function parseColorInput(input) {
  if (typeof input !== 'string') return null
  const str = input.trim()
  if (!str) return null

  // Hex
  if (isValidHex(str)) return hexToRgb(str)

  // rgb() / rgba()
  let match = str.match(
    /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/i
  )
  if (match) {
    return {
      r: clampInt(Number(match[1]), 0, 255),
      g: clampInt(Number(match[2]), 0, 255),
      b: clampInt(Number(match[3]), 0, 255),
    }
  }

  // hsl() / hsla()
  match = str.match(
    /^hsla?\(\s*([\d.]+)(?:deg)?[,\s]+([\d.]+)%[,\s]+([\d.]+)%(?:[,\s/]+([\d.]+%?))?\s*\)$/i
  )
  if (match) {
    return hslToRgb({ h: Number(match[1]), s: Number(match[2]), l: Number(match[3]) })
  }

  return null
}
