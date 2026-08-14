/**
 * ssr-entry.jsx
 * -----------------------------------------------------------------------------
 * SSR entry used by scripts/ssr-smoke.mjs to render the full app to a string.
 * Not part of the client bundle.
 * -----------------------------------------------------------------------------
 */

import { renderToString } from 'react-dom/server'
import App from '../src/App.jsx'

export function render() {
  return renderToString(<App />)
}
