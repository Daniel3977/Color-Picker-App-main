/**
 * ssr-smoke.mjs
 * -----------------------------------------------------------------------------
 * Renders the whole App to a string with React's server renderer. This catches
 * runtime errors (bad props, undefined reads, broken destructuring) that a
 * plain `vite build` cannot detect. Run with:  node scripts/ssr-smoke.mjs
 * -----------------------------------------------------------------------------
 */

import { build } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// 1. Bundle the App (SSR mode) in memory.
const result = await build({
  logLevel: 'error',
  build: {
    ssr: './scripts/ssr-entry.jsx',
    write: false,
    minify: false,
  },
})

const code = result.output.find((chunk) => chunk.type === 'chunk').code

// 2. Write the bundle inside the project so Node can resolve `react` from
//    ./node_modules, then import it.
const dir = join(process.cwd(), 'node_modules', '.cache', 'chroma-ssr')
mkdirSync(dir, { recursive: true })
const file = join(dir, 'entry.mjs')
writeFileSync(file, code)

const { render } = await import(pathToFileURL(file).href)
const html = render()

// 3. Sanity assertions on the rendered markup.
const checks = [
  ['renders the app title', html.includes('Chroma Lab')],
  ['renders the live preview', html.includes('Live Preview')],
  ['renders a hex code', html.includes('#4F46E5')],
  ['renders the color picker', html.includes('Saturation and value')],
  ['renders HEX input', html.includes('hex-input')],
  ['renders RGB group', html.includes('RGB')],
  ['renders HSL group', html.includes('HSL')],
  ['renders WCAG table', html.includes('WCAG')],
  ['renders palette generator', html.includes('Palette Generator')],
  ['renders gradient generator', html.includes('Gradient Generator')],
  ['renders snippets', html.includes('Code Snippets')],
  ['renders color blindness sim', html.includes('Color Vision Simulation')],
  ['renders saved colors', html.includes('Saved Colors')],
  ['renders recent colors', html.includes('Recent Colors')],
  ['renders a copy button', html.includes('btn-copy')],
  ['renders skip link', html.includes('Skip to main content')],
]

let failed = 0
for (const [name, ok] of checks) {
  if (ok) {
    console.log(`  \u2713 ${name}`)
  } else {
    failed += 1
    console.error(`  \u2717 ${name}`)
  }
}

console.log(failed === 0 ? `\nSSR smoke test passed (${html.length.toLocaleString()} chars rendered)` : `\n${failed} SSR checks failed`)
process.exit(failed === 0 ? 0 : 1)
