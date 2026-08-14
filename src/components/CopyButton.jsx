/**
 * CopyButton.jsx
 * -----------------------------------------------------------------------------
 * Reusable "copy to clipboard" button with:
 *  - async Clipboard API with a legacy `execCommand` fallback
 *  - inline "Copied ✓" feedback state
 *  - a screen-reader live region announcing the result
 * -----------------------------------------------------------------------------
 */

import { useRef, useState } from 'react'
import { CheckIcon, CopyIcon } from './Icons.jsx'

export default function CopyButton({
  text,
  label = 'Copy',
  iconOnly = false,
  className = '',
  ariaLabel,
}) {
  const [copied, setCopied] = useState(false)
  const announceRef = useRef(null)

  /** Copy `text` to the clipboard, then show feedback. */
  const handleCopy = async () => {
    try {
      // Modern browsers: async clipboard API.
      await navigator.clipboard.writeText(text)
    } catch {
      // Fallback for older browsers / non-secure contexts.
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }

    setCopied(true)
    // Announce the result to screen readers (aria-live region).
    if (announceRef.current) announceRef.current.textContent = `Copied ${text} to clipboard`
    window.setTimeout(() => {
      setCopied(false)
      if (announceRef.current) announceRef.current.textContent = ''
    }, 1600)
  }

  return (
    <button
      type="button"
      className={`btn-copy ${copied ? 'is-copied' : ''} ${className}`.trim()}
      onClick={handleCopy}
      aria-label={ariaLabel || `Copy ${label}`}
      title={ariaLabel || `Copy ${label}`}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {!iconOnly && <span>{copied ? 'Copied' : label}</span>}
      {/* Visually hidden live region for screen readers. */}
      <span ref={announceRef} className="sr-only" role="status" aria-live="polite" />
    </button>
  )
}
