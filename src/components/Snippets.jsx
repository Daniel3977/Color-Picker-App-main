/**
 * Snippets.jsx
 * -----------------------------------------------------------------------------
 * Generates ready-to-paste CSS / SCSS / Tailwind / CSS-variable snippets for
 * the current color, with a copy button per format.
 * -----------------------------------------------------------------------------
 */

import { useMemo, useState } from 'react'
import CopyButton from './CopyButton.jsx'

const TABS = [
  { id: 'css', label: 'CSS' },
  { id: 'scss', label: 'SCSS' },
  { id: 'tailwind', label: 'Tailwind' },
  { id: 'vars', label: 'CSS Variables' },
]

/** Build the four snippet variants from the current color values. */
function buildSnippets(hex, rgb, hsl) {
  const { r, g, b } = rgb
  const { h, s, l } = hsl

  return {
    css: `.selector {
  background-color: ${hex};
  color: ${hex};
}

/* Alternative formats */
.selector { background: rgb(${r}, ${g}, ${b}); }
.selector { background: hsl(${h}, ${s}%, ${l}%); }`,

    scss: `$color: ${hex};
$color-rgb: ${r}, ${g}, ${b};
$color-hsl: ${h}, ${s}%, ${l}%;

.selector {
  background-color: $color;
  color: $color;
}`,

    tailwind: `<!-- Arbitrary-value utilities -->
<div class="bg-[${hex}] text-[${hex}] border-[${hex}]"></div>

/* tailwind.config.js */
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: '${hex}',
      },
    },
  },
};`,

    vars: `:root {
  --color-primary: ${hex};
  --color-primary-rgb: ${r}, ${g}, ${b};
  --color-primary-hsl: ${h}, ${s}%, ${l}%;
}

.selector {
  color: var(--color-primary);
  background: rgb(var(--color-primary-rgb) / 0.85);
}`,
  }
}

export default function Snippets({ hex, rgb, hsl }) {
  const [activeTab, setActiveTab] = useState('css')

  const snippets = useMemo(() => buildSnippets(hex, rgb, hsl), [hex, rgb, hsl])
  const activeSnippet = snippets[activeTab] || snippets.css

  return (
    <section className="glass-card snippets" aria-labelledby="snippets-title">
      <div className="section-head">
        <h2 id="snippets-title" className="section-title">Code Snippets</h2>
      </div>

      <div className="snippet-tabs" role="tablist" aria-label="Snippet format">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`snippet-tab ${activeTab === tab.id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="code-block" role="tabpanel" aria-label={`${activeTab} snippet`}>
        <div className="code-block__head">
          <span className="code-block__label">{activeTab.toUpperCase()}</span>
          <CopyButton text={activeSnippet} label="Copy" />
        </div>
        <pre><code>{activeSnippet}</code></pre>
      </div>
    </section>
  )
}
