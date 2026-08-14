/**
 * useLocalStorage.js
 * -----------------------------------------------------------------------------
 * A drop-in replacement for useState that transparently persists the value in
 * `window.localStorage` under the given key.
 *
 * - Lazy initializer: reads the stored value on first render (or falls back to
 *   `initialValue` when nothing is stored / storage is unavailable).
 * - Writes the JSON-serialized value on every change.
 * - Listens to the `storage` event so multiple tabs stay in sync.
 * - Swallows storage errors (private mode, quota exceeded) gracefully.
 * -----------------------------------------------------------------------------
 */

import { useEffect, useState } from 'react'

/** Safely read + parse a localStorage key, falling back to a default. */
function readStoredValue(key, initialValue) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw !== null) return JSON.parse(raw)
  } catch {
    /* JSON.parse failed or storage unavailable — fall through to default */
  }
  return typeof initialValue === 'function' ? initialValue() : initialValue
}

export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readStoredValue(key, initialValue))

  // Persist whenever the value changes.
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* Storage full or blocked — the app keeps working in memory only. */
    }
  }, [key, value])

  // Keep multiple tabs in sync.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== key || event.newValue === null) return
      try {
        setValue(JSON.parse(event.newValue))
      } catch {
        /* ignore malformed cross-tab payloads */
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [key])

  return [value, setValue]
}
