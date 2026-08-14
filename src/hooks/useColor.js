/**
 * useColor.js
 * -----------------------------------------------------------------------------
 * The single source of truth for the app's color state.
 *
 * Design notes
 * -----------------------------------------------------------------------------
 * - The *canonical* representation is integer RGB ({ r, g, b }, 0–255). HEX,
 *   HSL and HSV are derived from it with useMemo, which guarantees that every
 *   format is always in sync and avoids duplicated state.
 * - A `commit` concept separates "tweaking" a color (slider drag / typing)
 *   from "settling" on it (releasing the slider, pressing Enter...). Only
 *   committed colors are pushed into the recent-color history, so a single
 *   drag does not flood the history list.
 * - Saved colors, palettes, history and the theme are persisted with the
 *   useLocalStorage hook.
 * -----------------------------------------------------------------------------
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import useLocalStorage from './useLocalStorage.js'
import * as conv from '../utils/colorConverter.js'

/** Maximum number of recent colors kept in history. */
const HISTORY_LIMIT = 24

/** Fallback color used if the initializer receives an invalid value. */
const DEFAULT_RGB = { r: 79, g: 70, b: 229 } // #4F46E5

/** Initial theme: user preference, else the OS color-scheme preference. */
function getInitialTheme() {
  try {
    if (window.matchMedia?.('(prefers-color-scheme: light)').matches) return 'light'
  } catch {
    /* matchMedia unavailable */
  }
  return 'dark'
}

export default function useColor(initialColor = '#4F46E5') {
  // ----- core color state ---------------------------------------------------
  const [rgb, setRgb] = useState(() => conv.hexToRgb(initialColor) || DEFAULT_RGB)

  // ----- persisted collections ----------------------------------------------
  const [history, setHistory] = useLocalStorage('cp_history', []) // hex strings
  const [saved, setSaved] = useLocalStorage('cp_saved', []) // [{ hex, fav, ts }]
  const [palettes, setPalettes] = useLocalStorage('cp_palettes', []) // [{ id, name, colors }]
  const [theme, setTheme] = useLocalStorage('cp_theme', getInitialTheme)

  // Ref mirror of `rgb` so callbacks (e.g. commit) can always read the latest
  // color without being re-created or closing over a stale value.
  const rgbRef = useRef(rgb)
  rgbRef.current = rgb

  // ----- derived formats (memoized — recalculated only when rgb changes) -----
  const hex = useMemo(() => conv.rgbToHex(rgb), [rgb])
  const hsl = useMemo(() => conv.rgbToHsl(rgb), [rgb])
  const hsv = useMemo(() => conv.rgbToHsv(rgb), [rgb])

  // Apply the theme to <html data-theme="..."> so the CSS variables switch.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // ----- color setters (each takes one authoritative format) ----------------
  const setHex = useCallback((value) => {
    const parsed = conv.hexToRgb(value)
    if (parsed) setRgb(parsed) // ignore invalid input silently
  }, [])

  const setHsl = useCallback((value) => {
    setRgb(conv.hslToRgb(value))
  }, [])

  const setHsv = useCallback((value) => {
    setRgb(conv.hsvToRgb(value))
  }, [])

  const setRgbSafe = useCallback((value) => {
    setRgb({
      r: conv.clampInt(value.r, 0, 255),
      g: conv.clampInt(value.g, 0, 255),
      b: conv.clampInt(value.b, 0, 255),
    })
  }, [])

  /** Push a color into the recent-history list (deduped, newest first, capped). */
  const commit = useCallback(
    (targetRgb) => {
      const target = targetRgb || rgbRef.current
      const hexNow = conv.rgbToHex(target)
      setHistory((prev) => [hexNow, ...prev.filter((h) => h !== hexNow)].slice(0, HISTORY_LIMIT))
    },
    [setHistory]
  )

  /** Apply + commit a hex color in one step (used by swatches & random). */
  const applyHex = useCallback(
    (value) => {
      const parsed = conv.hexToRgb(value)
      if (!parsed) return
      setRgb(parsed)
      commit(parsed)
    },
    [commit]
  )

  /** Generate a random vibrant color (random hue, medium saturation/lightness). */
  const randomize = useCallback(() => {
    const next = conv.hslToRgb({
      h: Math.floor(Math.random() * 360),
      s: 55 + Math.floor(Math.random() * 46), // 55–100
      l: 40 + Math.floor(Math.random() * 31), // 40–70
    })
    setRgb(next)
    commit(next)
  }, [commit])

  // ----- saved colors --------------------------------------------------------
  const isSaved = useMemo(() => saved.some((item) => item.hex === hex), [saved, hex])

  /** Toggle the *current* color in the saved collection. */
  const toggleSave = useCallback(() => {
    setSaved((prev) =>
      prev.some((item) => item.hex === hex)
        ? prev.filter((item) => item.hex !== hex)
        : [{ hex, fav: true, ts: Date.now() }, ...prev]
    )
  }, [hex, setSaved])

  /** Toggle an arbitrary hex string in the saved collection (from history). */
  const toggleSaveForHex = useCallback(
    (colorHex) => {
      setSaved((prev) =>
        prev.some((item) => item.hex === colorHex)
          ? prev.filter((item) => item.hex !== colorHex)
          : [{ hex: colorHex, fav: true, ts: Date.now() }, ...prev]
      )
    },
    [setSaved]
  )

  /** Star / un-star a saved color (favorite filter). */
  const toggleFavorite = useCallback(
    (colorHex) => {
      setSaved((prev) =>
        prev.map((item) => (item.hex === colorHex ? { ...item, fav: !item.fav } : item))
      )
    },
    [setSaved]
  )

  /** Remove a single saved color. */
  const removeSaved = useCallback(
    (colorHex) => setSaved((prev) => prev.filter((item) => item.hex !== colorHex)),
    [setSaved]
  )

  // ----- history -------------------------------------------------------------
  const removeHistoryItem = useCallback(
    (colorHex) => setHistory((prev) => prev.filter((h) => h !== colorHex)),
    [setHistory]
  )

  const clearHistory = useCallback(() => setHistory([]), [setHistory])

  // ----- palettes -------------------------------------------------------------
  const savePalette = useCallback(
    (name, colors) => {
      const clean = colors.filter((c) => typeof c === 'string' && conv.isValidHex(c))
      if (!name.trim() || clean.length === 0) return
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      setPalettes((prev) => [...prev, { id, name: name.trim(), colors: clean }])
    },
    [setPalettes]
  )

  const removePalette = useCallback(
    (id) => setPalettes((prev) => prev.filter((p) => p.id !== id)),
    [setPalettes]
  )

  // ----- theme ----------------------------------------------------------------
  const toggleTheme = useCallback(
    () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    [setTheme]
  )

  // ----- export / import ------------------------------------------------------
  /** Download the current library (saved, history, palettes) as a JSON file. */
  const exportJSON = useCallback(() => {
    const payload = {
      app: 'chroma-lab',
      version: 1,
      exportedAt: new Date().toISOString(),
      saved,
      history,
      palettes,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'chroma-lab-colors.json'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  }, [saved, history, palettes])

  /**
   * Import a JSON export file. Validates the shape of every field and merges
   * the incoming data into the existing collections (deduped).
   * @returns {{ ok: boolean, message: string }}
   */
  const importData = useCallback(
    (json) => {
      try {
        const data = JSON.parse(json)

        const cleanHexArray = (arr) =>
          Array.isArray(arr)
            ? arr.filter((h) => typeof h === 'string' && conv.isValidHex(h))
            : []

        const cleanSaved = (arr) =>
          Array.isArray(arr)
            ? arr
                .filter(
                  (item) =>
                    item && typeof item === 'object' && conv.isValidHex(item.hex)
                )
                .map((item) => ({
                  hex: item.hex,
                  fav: Boolean(item.fav),
                  ts: typeof item.ts === 'number' ? item.ts : Date.now(),
                }))
            : []

        const cleanPalettes = (arr) =>
          Array.isArray(arr)
            ? arr
                .filter(
                  (p) =>
                    p &&
                    typeof p.name === 'string' &&
                    Array.isArray(p.colors) &&
                    p.colors.length > 0 &&
                    p.colors.every((c) => typeof c === 'string' && conv.isValidHex(c))
                )
                .map((p) => ({
                  id:
                    typeof p.id === 'string'
                      ? p.id
                      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                  name: p.name,
                  colors: p.colors,
                }))
            : []

        const newHistory = cleanHexArray(data.history)
        const newSaved = cleanSaved(data.saved)
        const newPalettes = cleanPalettes(data.palettes)

        if (newHistory.length > 0) {
          setHistory((prev) =>
            Array.from(new Set([...newHistory, ...prev])).slice(0, HISTORY_LIMIT)
          )
        }
        if (newSaved.length > 0) {
          setSaved((prev) => {
            const existing = new Set(prev.map((item) => item.hex))
            return [...prev, ...newSaved.filter((item) => !existing.has(item.hex))]
          })
        }
        if (newPalettes.length > 0) {
          setPalettes((prev) => [...prev, ...newPalettes])
        }

        return {
          ok: true,
          message: `Imported ${newSaved.length} saved color(s), ${newHistory.length} recent color(s) and ${newPalettes.length} palette(s).`,
        }
      } catch {
        return { ok: false, message: 'That file could not be read as valid JSON.' }
      }
    },
    [setHistory, setSaved, setPalettes]
  )

  return {
    // state
    rgb,
    hex,
    hsl,
    hsv,
    history,
    saved,
    palettes,
    theme,
    isSaved,
    // actions
    setHex,
    setHsl,
    setHsv,
    setRgbSafe,
    commit,
    applyHex,
    randomize,
    toggleSave,
    toggleSaveForHex,
    toggleFavorite,
    removeSaved,
    removeHistoryItem,
    clearHistory,
    savePalette,
    removePalette,
    toggleTheme,
    exportJSON,
    importData,
  }
}
