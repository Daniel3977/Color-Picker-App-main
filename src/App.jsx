/**
 * App.jsx
 * -----------------------------------------------------------------------------
 * Root component. Owns the central color state (via useColor) and wires it
 * into the presentational components. Layout:
 *
 *   Header
 *   └ Live Preview (animated stage + WCAG analysis)
 *   ├ Color Picker (SV area + hue slider)   ┃   Color Formats (HEX/RGB/HSL)
 *   ├ Palette Generator                     ┃   Gradient Generator
 *   │                                       ┃   Code Snippets
 *   │                                       ┃   Color Vision Simulation
 *   └ Saved Colors (history + library + import/export)
 * -----------------------------------------------------------------------------
 */

import useColor from './hooks/useColor.js'
import Header from './components/Header.jsx'
import ColorPreview from './components/ColorPreview.jsx'
import ColorPicker from './components/ColorPicker.jsx'
import ColorFormats from './components/ColorFormats.jsx'
import SavedColors from './components/SavedColors.jsx'
import PaletteGenerator from './components/PaletteGenerator.jsx'
import GradientGenerator from './components/GradientGenerator.jsx'
import Snippets from './components/Snippets.jsx'
import ColorBlindSim from './components/ColorBlindSim.jsx'

export default function App() {
  const color = useColor()
  const { rgb, hex, hsl, hsv, history, saved, palettes, theme, isSaved } = color

  /** Apply a hex color from any swatch: set + push into history. */
  const handleApplyHex = (colorHex) => color.applyHex(colorHex)

  return (
    <div className="app">
      {/* Decorative animated gradient blobs behind the glass cards. */}
      <div className="bg-blobs" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <a className="skip-link" href="#main">Skip to main content</a>

      <div className="app__shell">
        <Header
          theme={theme}
          onToggleTheme={color.toggleTheme}
          onRandom={color.randomize}
        />

        <main id="main" className="app__main">
          {/* Hero preview with WCAG analysis */}
          <ColorPreview
            hex={hex}
            rgb={rgb}
            hsl={hsl}
            isSaved={isSaved}
            onToggleSave={color.toggleSave}
          />

          {/* Primary editing row */}
          <div className="grid grid--2">
            <ColorPicker
              hsv={hsv}
              hex={hex}
              onChange={color.setHsv}
              onCommit={color.commit}
              onNativePick={color.applyHex}
            />
            <ColorFormats
              hex={hex}
              rgb={rgb}
              hsl={hsl}
              onHexChange={color.setHex}
              onRgbChange={color.setRgbSafe}
              onHslChange={color.setHsl}
              onCommit={color.commit}
            />
          </div>

          {/* Advanced tools row */}
          <div className="grid grid--2">
            <PaletteGenerator
              rgb={rgb}
              onApplyHex={handleApplyHex}
              palettes={palettes}
              onSavePalette={color.savePalette}
              onRemovePalette={color.removePalette}
            />
            <div className="stack">
              <GradientGenerator hex={hex} rgb={rgb} onApplyHex={handleApplyHex} />
              <Snippets hex={hex} rgb={rgb} hsl={hsl} />
              <ColorBlindSim rgb={rgb} />
            </div>
          </div>

          {/* History + library */}
          <SavedColors
            history={history}
            saved={saved}
            isCurrentSaved={isSaved}
            onApplyHex={handleApplyHex}
            onRemoveHistory={color.removeHistoryItem}
            onClearHistory={color.clearHistory}
            onToggleSaveHex={color.toggleSaveForHex}
            onToggleFavorite={color.toggleFavorite}
            onRemoveSaved={color.removeSaved}
            onSaveCurrent={color.toggleSave}
            onExport={color.exportJSON}
            onImport={color.importData}
          />
        </main>

        <footer className="app__footer">
          <p>Chroma Lab · built with React &amp; Vite · colors persist in your browser via Local Storage</p>
        </footer>
      </div>
    </div>
  )
}
