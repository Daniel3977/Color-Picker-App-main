/**
 * paletteGenerator.js
 * -----------------------------------------------------------------------------
 * Color-harmony palette generators built on top of the HSL wheel.
 * Every function takes an RGB object and returns an array of RGB objects.
 * -----------------------------------------------------------------------------
 */

import { clamp, hslToRgb, rgbToHsl } from './colorConverter.js'

/** Two colors directly opposite on the hue wheel (180° apart). */
export function complementary(rgb) {
  const { h, s, l } = rgbToHsl(rgb)
  return [rgb, hslToRgb({ h: (h + 180) % 360, s, l })]
}

/** Neighbors of the hue on the wheel — harmonious, low-contrast set. */
export function analogous(rgb) {
  const { h, s, l } = rgbToHsl(rgb)
  return [-30, 0, 30].map((offset) =>
    hslToRgb({ h: (h + offset + 360) % 360, s, l })
  )
}

/** Three colors evenly spaced 120° apart on the hue wheel. */
export function triadic(rgb) {
  const { h, s, l } = rgbToHsl(rgb)
  return [0, 120, 240].map((offset) => hslToRgb({ h: (h + offset) % 360, s, l }))
}

/** Shades/tints of a single hue across the lightness scale. */
export function monochromatic(rgb) {
  const { h, s } = rgbToHsl(rgb)
  const lightnessSteps = [15, 35, 50, 70, 88]
  return lightnessSteps.map((l) => hslToRgb({ h, s: clamp(s, 20, 100), l }))
}

/** Named scheme registry — used by the PaletteGenerator UI. */
export const SCHEMES = [
  { id: 'complementary', label: 'Complementary', build: complementary },
  { id: 'analogous', label: 'Analogous', build: analogous },
  { id: 'triadic', label: 'Triadic', build: triadic },
  { id: 'monochromatic', label: 'Monochromatic', build: monochromatic },
]

/**
 * Build a CSS linear-gradient string from a list of hex colors.
 * @param {string[]} colors - hex strings, at least 2
 * @param {number} angle - gradient angle in degrees
 */
export function buildLinearGradient(colors, angle = 135) {
  if (!Array.isArray(colors) || colors.length < 2) {
    return 'linear-gradient(135deg, #000000, #ffffff)'
  }
  const stops = colors
    .map((color, index) => `${color} ${Math.round((index / (colors.length - 1)) * 100)}%`)
    .join(', ')
  return `linear-gradient(${angle}deg, ${stops})`
}
