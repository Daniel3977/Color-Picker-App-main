/**
 * accessibility.js
 * -----------------------------------------------------------------------------
 * WCAG 2.1 contrast & luminance helpers plus color-blindness simulation.
 * All functions are pure and operate on RGB objects ({ r, g, b } 0–255).
 * -----------------------------------------------------------------------------
 */

import { clampInt } from './colorConverter.js'

/* -------------------------------------------------------------------------- */
/* Luminance & contrast                                                        */
/* -------------------------------------------------------------------------- */

/** Linearize a single sRGB channel (0–255) to relative luminance space. */
function linearizeChannel(channel) {
  const value = channel / 255
  // sRGB transfer function per WCAG 2.x / IEC 61966-2-1
  return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)
}

/** Compute WCAG relative luminance (0 = black … 1 = white). */
export function relativeLuminance({ r, g, b }) {
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  )
}

/**
 * Compute the WCAG 2.x contrast ratio between two colors.
 * Ratio ranges from 1:1 (identical) up to 21:1 (black vs white).
 */
export function contrastRatio(colorA, colorB) {
  const luminanceA = relativeLuminance(colorA)
  const luminanceB = relativeLuminance(colorB)
  const [lighter, darker] =
    luminanceA > luminanceB ? [luminanceA, luminanceB] : [luminanceB, luminanceA]
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Map a contrast ratio to a WCAG 2.1 level for a given text size.
 * Returns 'AAA' | 'AA' | 'Fail'.
 */
export function wcagLevel(ratio, isLargeText = false) {
  if (isLargeText) return ratio >= 4.5 ? 'AAA' : ratio >= 3 ? 'AA' : 'Fail'
  return ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'Fail'
}

/**
 * Pick the text color ('#FFFFFF' or '#000000') that achieves the highest
 * contrast against the given background color.
 */
export function bestTextColor(rgb) {
  const withWhite = contrastRatio(rgb, { r: 255, g: 255, b: 255 })
  const withBlack = contrastRatio(rgb, { r: 0, g: 0, b: 0 })
  return withWhite >= withBlack ? '#FFFFFF' : '#000000'
}

/* -------------------------------------------------------------------------- */
/* Color blindness simulation                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Approximation matrices for the three common forms of color blindness.
 * Applied in gamma space (a widely used simplification of the Brettel/Viénot
 * model) — good enough for a "how does this roughly look" preview.
 */
const BLINDNESS_MATRICES = {
  protanopia: [
    [0.56667, 0.43333, 0.0],
    [0.55833, 0.44167, 0.0],
    [0.0, 0.24167, 0.75833],
  ],
  deuteranopia: [
    [0.625, 0.375, 0.0],
    [0.7, 0.3, 0.0],
    [0.0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0.0],
    [0.0, 0.43333, 0.56667],
    [0.0, 0.475, 0.525],
  ],
}

/**
 * Simulate how `rgb` appears to someone with a given color-vision deficiency.
 * `type` must be one of 'protanopia' | 'deuteranopia' | 'tritanopia'.
 * Returns a new RGB object.
 */
export function simulateColorBlindness(rgb, type) {
  const matrix = BLINDNESS_MATRICES[type]
  if (!matrix) return { r: rgb.r, g: rgb.g, b: rgb.b }

  const [r, g, b] = [
    clampInt(rgb.r, 0, 255) / 255,
    clampInt(rgb.g, 0, 255) / 255,
    clampInt(rgb.b, 0, 255) / 255,
  ]

  const [outR, outG, outB] = matrix.map((row) => row[0] * r + row[1] * g + row[2] * b)

  return {
    r: Math.round(clampInt(outR * 255, 0, 255)),
    g: Math.round(clampInt(outG * 255, 0, 255)),
    b: Math.round(clampInt(outB * 255, 0, 255)),
  }
}
