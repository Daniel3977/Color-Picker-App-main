/**
 * SavedColors.jsx
 * -----------------------------------------------------------------------------
 * The color library:
 *   - "Recent colors" — auto-tracked history strip (click to re-apply)
 *   - "Saved colors" — searchable, filterable collection with favorites,
 *     delete, copy, plus JSON export / import.
 * -----------------------------------------------------------------------------
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import CopyButton from './CopyButton.jsx'
import {
  DownloadIcon,
  HeartIcon,
  SearchIcon,
  StarIcon,
  TrashIcon,
  UploadIcon,
} from './Icons.jsx'

export default function SavedColors({
  history,
  saved,
  isCurrentSaved,
  onApplyHex,
  onRemoveHistory,
  onClearHistory,
  onToggleSaveHex,
  onToggleFavorite,
  onRemoveSaved,
  onSaveCurrent,
  onExport,
  onImport,
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all') // 'all' | 'fav'
  const [importMessage, setImportMessage] = useState(null)
  const fileInputRef = useRef(null)

  // Search + favorite filtering, memoized on the relevant inputs.
  const filteredSaved = useMemo(() => {
    const q = query.trim().toLowerCase()
    return saved.filter((item) => {
      const matchesQuery = !q || item.hex.toLowerCase().includes(q)
      const matchesFilter = filter === 'all' || item.fav
      return matchesQuery && matchesFilter
    })
  }, [saved, query, filter])

  // Auto-dismiss the import status message after a few seconds.
  useEffect(() => {
    if (!importMessage) return undefined
    const timer = window.setTimeout(() => setImportMessage(null), 5000)
    return () => window.clearTimeout(timer)
  }, [importMessage])

  /** Read a chosen file and hand its text to the import handler. */
  const handleImportFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = '' // allow re-selecting the same file
    if (!file) return
    try {
      const text = await file.text()
      setImportMessage(onImport(text))
    } catch {
      setImportMessage({ ok: false, message: 'Could not read the selected file.' })
    }
  }

  return (
    <>
      {/* ---------------- Recent history ---------------- */}
      <section className="glass-card history" aria-labelledby="history-title">
        <div className="section-head">
          <div>
            <h2 id="history-title" className="section-title">Recent Colors</h2>
            <p className="section-sub">Your last {Math.max(history.length, 1)} pick(s)</p>
          </div>
          {history.length > 0 && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClearHistory}>
              Clear all
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="empty-state">Colors you pick will appear here automatically.</p>
        ) : (
          <ul className="history-list">
            {history.map((colorHex) => (
              <li key={colorHex} className="history-item">
                <button
                  type="button"
                  className="history-item__swatch"
                  style={{ background: colorHex }}
                  onClick={() => onApplyHex(colorHex)}
                  aria-label={`Apply color ${colorHex}`}
                  title={`Apply ${colorHex}`}
                />
                <code className="history-item__hex">{colorHex}</code>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onToggleSaveHex(colorHex)}
                  aria-label={`Save ${colorHex} to your saved colors`}
                  title="Save color"
                >
                  <StarIcon />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  onClick={() => onRemoveHistory(colorHex)}
                  aria-label={`Remove ${colorHex} from history`}
                  title="Remove from history"
                >
                  <TrashIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------------- Saved colors library ---------------- */}
      <section className="glass-card library" aria-labelledby="library-title">
        <div className="section-head section-head--wrap">
          <div>
            <h2 id="library-title" className="section-title">Saved Colors</h2>
            <p className="section-sub">{saved.length} saved · persisted in your browser</p>
          </div>
          <div className="library__actions">
            <button
              type="button"
              className={`btn ${isCurrentSaved ? 'btn--saved' : 'btn--accent'}`}
              onClick={onSaveCurrent}
              aria-pressed={isCurrentSaved}
            >
              <HeartIcon filled={isCurrentSaved} />
              <span>{isCurrentSaved ? 'Saved' : 'Save current'}</span>
            </button>
            <button type="button" className="btn btn--ghost" onClick={onExport} aria-label="Export colors as JSON">
              <DownloadIcon />
              <span>Export</span>
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Import colors from JSON"
            >
              <UploadIcon />
              <span>Import</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={handleImportFile}
              aria-hidden="true"
              tabIndex={-1}
            />
          </div>
        </div>

        {/* Import feedback (live region so screen readers announce it). */}
        {importMessage && (
          <p
            className={`import-status ${importMessage.ok ? 'is-ok' : 'is-error'}`}
            role="status"
            aria-live="polite"
          >
            {importMessage.message}
          </p>
        )}

        <div className="library__toolbar">
          <label className="search-box">
            <SearchIcon />
            <span className="sr-only">Search saved colors</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by hex code…"
              aria-label="Search saved colors"
            />
          </label>

          <div className="filter-chips" role="group" aria-label="Filter saved colors">
            <button
              type="button"
              className={`chip ${filter === 'all' ? 'is-active' : ''}`}
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              type="button"
              className={`chip ${filter === 'fav' ? 'is-active' : ''}`}
              aria-pressed={filter === 'fav'}
              onClick={() => setFilter('fav')}
            >
              <StarIcon filled /> Favorites
            </button>
          </div>
        </div>

        {filteredSaved.length === 0 ? (
          <p className="empty-state">
            {saved.length === 0
              ? 'Nothing saved yet. Click “Save current” (♥) or press the star on a recent color.'
              : 'No saved colors match your search or filter.'}
          </p>
        ) : (
          <ul className="swatch-grid">
            {filteredSaved.map((item) => (
              <li key={item.hex} className="swatch-card">
                <button
                  type="button"
                  className="swatch-card__color"
                  style={{ background: item.hex }}
                  onClick={() => onApplyHex(item.hex)}
                  aria-label={`Apply color ${item.hex}`}
                  title={`Apply ${item.hex}`}
                />
                <div className="swatch-card__body">
                  <code className="swatch-card__hex">{item.hex}</code>
                  <div className="swatch-card__actions">
                    <button
                      type="button"
                      className={`icon-btn ${item.fav ? 'is-fav' : ''}`}
                      aria-pressed={item.fav}
                      aria-label={item.fav ? `Unmark ${item.hex} as favorite` : `Mark ${item.hex} as favorite`}
                      onClick={() => onToggleFavorite(item.hex)}
                      title={item.fav ? 'Remove from favorites' : 'Mark as favorite'}
                    >
                      <StarIcon filled={item.fav} />
                    </button>
                    <CopyButton text={item.hex} iconOnly ariaLabel={`Copy ${item.hex}`} />
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => onRemoveSaved(item.hex)}
                      aria-label={`Delete ${item.hex}`}
                      title="Delete"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
