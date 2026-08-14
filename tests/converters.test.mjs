/**
 * converters.test.mjs
 * -----------------------------------------------------------------------------
 * Lightweight unit tests for the color utilities — run with:
 *
 *   npm test
 *
 * Uses only Node's built-in `assert`, so no test framework is required.
 * -----------------------------------------------------------------------------
 */

import assert from 'node:assert/strict'
import {
  hexToRgb,
  hslToRgb,
  hsvToRgb,
  isValidHex,
  parseColorInput,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
  formatRgb,
  formatHsl,
  clamp,
} from '../src/utils/colorConverter.js'
import {
  contrastRatio,
  relativeLuminance,
  simulateColorBlindness,
  wcagLevel,
} from '../src/utils/accessibility.js'
import {
  analogous,
  buildLinearGradient,
  complementary,
  monochromatic,
  triadic,
} from '../src/utils/paletteGenerator.js'

let passed = 0
let failed = 0

/** Tiny test harness. */
function test(name, fn) {
  try {
    fn()
    passed += 1
    console.log(`  \u2713 ${name}`)
  } catch (error) {
    failed += 1
    console.error(`  \u2717 ${name}`)
    console.error(`    ${error.message}`)
  }
}

/** Assert two RGB objects are within a small tolerance per channel. */
function assertRgbClose(actual, expected, tolerance = 2) {
  for (const channel of ['r', 'g', 'b']) {
    assert.ok(
      Math.abs(actual[channel] - expected[channel]) <= tolerance,
      `expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)} (${channel} off by ${Math.abs(actual[channel] - expected[channel])})`
    )
  }
}

/* =============================== HEX ======================================= */

test('rgbToHex formats #3B82F6 correctly', () => {
  assert.equal(rgbToHex({ r: 59, g: 130, b: 246 }), '#3B82F6')
})

test('rgbToHex clamps out-of-range channels', () => {
  assert.equal(rgbToHex({ r: 300, g: -5, b: 0 }), '#FF0000')
})

test('hexToRgb parses 6-digit hex', () => {
  assert.deepEqual(hexToRgb('#FF8000'), { r: 255, g: 128, b: 0 })
})

test('hexToRgb parses lowercase + bare hex', () => {
  assert.deepEqual(hexToRgb('ff8000'), { r: 255, g: 128, b: 0 })
})

test('hexToRgb expands 3-digit shorthand', () => {
  assert.deepEqual(hexToRgb('#f0a'), { r: 255, g: 0, b: 170 })
})

test('hexToRgb returns null for invalid input', () => {
  assert.equal(hexToRgb('#GGGGGG'), null)
  assert.equal(hexToRgb('12'), null)
  assert.equal(hexToRgb(null), null)
})

test('isValidHex accepts #RGB and #RRGGBB', () => {
  assert.equal(isValidHex('#fff'), true)
  assert.equal(isValidHex('#3B82F6'), true)
  assert.equal(isValidHex('#3B82F'), false)
  assert.equal(isValidHex('xyz'), false)
})

/* =============================== HSL ======================================= */

test('rgbToHsl / hslToRgb round-trip for known colors', () => {
  const cases = [
    { rgb: { r: 255, g: 0, b: 0 }, hsl: { h: 0, s: 100, l: 50 } },
    { rgb: { r: 0, g: 255, b: 0 }, hsl: { h: 120, s: 100, l: 50 } },
    { rgb: { r: 0, g: 0, b: 255 }, hsl: { h: 240, s: 100, l: 50 } },
    { rgb: { r: 255, g: 255, b: 255 }, hsl: { h: 0, s: 0, l: 100 } },
    { rgb: { r: 0, g: 0, b: 0 }, hsl: { h: 0, s: 0, l: 0 } },
    { rgb: { r: 128, g: 128, b: 128 }, hsl: { h: 0, s: 0, l: 50 } },
  ]
  for (const { rgb, hsl } of cases) {
    const roundTrip = rgbToHsl(rgb)
    assert.equal(roundTrip.h, hsl.h, `hue for ${JSON.stringify(rgb)}`)
    assert.equal(roundTrip.s, hsl.s, `saturation for ${JSON.stringify(rgb)}`)
    assert.equal(roundTrip.l, hsl.l, `lightness for ${JSON.stringify(rgb)}`)
  }
})

test('hslToRgb converts known HSL values', () => {
  assert.deepEqual(hslToRgb({ h: 0, s: 100, l: 50 }), { r: 255, g: 0, b: 0 })
  assertRgbClose(hslToRgb({ h: 210, s: 100, l: 50 }), { r: 0, g: 128, b: 255 })
})

test('hslToRgb handles hue wrapping (negative / > 360)', () => {
  assert.deepEqual(hslToRgb({ h: 360, s: 100, l: 50 }), { r: 255, g: 0, b: 0 })
  assert.deepEqual(hslToRgb({ h: -120, s: 100, l: 50 }), { r: 0, g: 0, b: 255 })
})

test('hslToRgb returns grayscale when saturation is 0', () => {
  assert.deepEqual(hslToRgb({ h: 123, s: 0, l: 40 }), { r: 102, g: 102, b: 102 })
})

/* =============================== HSV ======================================= */

test('rgbToHsv / hsvToRgb round-trip', () => {
  const rgb = { r: 60, g: 180, b: 240 }
  const hsv = rgbToHsv(rgb)
  const back = hsvToRgb(hsv)
  assertRgbClose(back, rgb, 2)
})

test('rgbToHsv known values', () => {
  assert.deepEqual(rgbToHsv({ r: 255, g: 0, b: 0 }), { h: 0, s: 100, v: 100 })
  assert.deepEqual(rgbToHsv({ r: 0, g: 0, b: 0 }), { h: 0, s: 0, v: 0 })
  assert.deepEqual(rgbToHsv({ r: 255, g: 255, b: 255 }), { h: 0, s: 0, v: 100 })
})

/* ==================== Randomized round-trip (no drift) ===================== */

test('randomized hex → rgb → hex is lossless', () => {
  for (let i = 0; i < 500; i += 1) {
    const r = Math.floor(Math.random() * 256)
    const g = Math.floor(Math.random() * 256)
    const b = Math.floor(Math.random() * 256)
    const hex = rgbToHex({ r, g, b })
    assert.deepEqual(hexToRgb(hex), { r, g, b })
  }
})

test('randomized hsl → rgb → hsl round-trips within tolerance', () => {
  // Hue is only mathematically stable for saturated, mid-lightness colors —
  // near-grayscale hues are undefined-ish and integer rounding amplifies them.
  // We therefore constrain the sample space to s ≥ 25 and l ∈ [10, 90], where
  // the round-trip is guaranteed stable, and assert with a wrap-aware hue diff.
  const hueDistance = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b))
  for (let i = 0; i < 1000; i += 1) {
    const hsl = {
      h: Math.floor(Math.random() * 360),
      s: 25 + Math.floor(Math.random() * 76),
      l: 10 + Math.floor(Math.random() * 81),
    }
    const back = rgbToHsl(hslToRgb(hsl))
    assert.ok(hueDistance(back.h, hsl.h) <= 3, `hue drift: ${back.h} vs ${hsl.h}`)
    assert.ok(Math.abs(back.s - hsl.s) <= 2, `saturation drift: ${back.s} vs ${hsl.s}`)
    assert.ok(Math.abs(back.l - hsl.l) <= 2, `lightness drift: ${back.l} vs ${hsl.l}`)
  }
})

/* ======================= Loose input parsing =============================== */

test('parseColorInput handles hex, rgb() and hsl()', () => {
  assert.deepEqual(parseColorInput('#3B82F6'), { r: 59, g: 130, b: 246 })
  assert.deepEqual(parseColorInput('rgb(10, 20, 30)'), { r: 10, g: 20, b: 30 })
  assert.deepEqual(parseColorInput('rgba(10,20,30,0.5)'), { r: 10, g: 20, b: 30 })
  // hsl(210, 100%, 50%) is exactly (0, 127.5, 255) — allow ±1 channel rounding.
  assertRgbClose(parseColorInput('hsl(210, 100%, 50%)'), { r: 0, g: 128, b: 255 }, 1)
  assert.equal(parseColorInput('not a color'), null)
})

/* ======================= Formatting ======================================== */

test('formatRgb / formatHsl produce CSS strings', () => {
  assert.equal(formatRgb({ r: 59, g: 130, b: 246 }), 'rgb(59, 130, 246)')
  assert.equal(formatHsl({ h: 210, s: 100, l: 50 }), 'hsl(210, 100%, 50%)')
})

test('clamp utility', () => {
  assert.equal(clamp(300, 0, 255), 255)
  assert.equal(clamp(-4, 0, 255), 0)
  assert.equal(clamp(42, 0, 100), 42)
})

/* ======================= Accessibility math ================================ */

test('relative luminance of black is 0 and white is 1', () => {
  assert.equal(relativeLuminance({ r: 0, g: 0, b: 0 }), 0)
  assert.equal(relativeLuminance({ r: 255, g: 255, b: 255 }), 1)
})

test('contrast ratio of black vs white is 21', () => {
  assert.ok(Math.abs(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }) - 21) < 0.01)
})

test('contrast ratio of identical colors is 1', () => {
  assert.equal(contrastRatio({ r: 120, g: 40, b: 200 }, { r: 120, g: 40, b: 200 }), 1)
})

test('wcagLevel thresholds', () => {
  assert.equal(wcagLevel(2.9, false), 'Fail')
  assert.equal(wcagLevel(4.5, false), 'AA')
  assert.equal(wcagLevel(7.0, false), 'AAA')
  assert.equal(wcagLevel(3.0, true), 'AA')
  assert.equal(wcagLevel(4.5, true), 'AAA')
})

test('color blindness simulation returns valid RGB', () => {
  for (const type of ['protanopia', 'deuteranopia', 'tritanopia']) {
    const result = simulateColorBlindness({ r: 200, g: 90, b: 30 }, type)
    for (const channel of [result.r, result.g, result.b]) {
      assert.ok(channel >= 0 && channel <= 255)
    }
  }
  // Unknown type returns the input unchanged.
  assert.deepEqual(simulateColorBlindness({ r: 1, g: 2, b: 3 }, 'nope'), { r: 1, g: 2, b: 3 })
})

/* ======================= Palette generation ================================ */

test('complementary shifts hue by 180', () => {
  const [a, b] = complementary({ r: 255, g: 0, b: 0 }) // red
  assert.equal(rgbToHex(a), '#FF0000')
  assert.deepEqual(rgbToHsl(b), { h: 180, s: 100, l: 50 }) // cyan
})

test('analogous returns 3 colors', () => {
  const colors = analogous({ r: 0, g: 128, b: 255 })
  assert.equal(colors.length, 3)
})

test('triadic returns 3 colors with hues 120° apart', () => {
  const colors = triadic({ r: 255, g: 0, b: 0 })
  const hues = colors.map((c) => rgbToHsl(c).h).sort((x, y) => x - y)
  assert.deepEqual(hues, [0, 120, 240])
})

test('monochromatic returns 5 colors of the same hue', () => {
  const colors = monochromatic({ r: 80, g: 160, b: 220 })
  assert.equal(colors.length, 5)
  const hues = new Set(colors.map((c) => rgbToHsl(c).h))
  assert.equal(hues.size, 1)
})

test('buildLinearGradient creates a CSS gradient string', () => {
  const css = buildLinearGradient(['#FF0000', '#0000FF'], 90)
  assert.ok(css.startsWith('linear-gradient(90deg, #FF0000 0%, #0000FF 100%)'))
})

/* =============================== Summary =================================== */

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed === 0 ? 0 : 1)
