// Packs the whole site into one HTML file that opens without a server. Run after `next build`.
import { build } from 'esbuild'
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
const mime = { glb: 'model/gltf-binary', webp: 'image/webp', png: 'image/png', json: 'application/json', woff2: 'font/woff2' }
const uri = (f) => `data:${mime[f.split('.').pop()]};base64,${readFileSync(f).toString('base64')}`
const assets = {}
for (const d of ['models', 'posters', 'partners', 'data']) for (const f of readdirSync(`public/${d}`)) assets[`/${d}/${f}`] = uri(`public/${d}/${f}`)
const js = await build({
  stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
    import { useState } from 'react'; import { createRoot } from 'react-dom/client'; import { Site } from './src/components/Site'; import type { Lang } from './src/lib/i18n'
    function App() { const [l, set] = useState<Lang>('ru'); return <Site key={l} lang={l} go={(x) => { document.documentElement.lang = x; set(x) }} /> }
    createRoot(document.getElementById('app')!).render(<App />)` },
  bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', jsx: 'automatic', tsconfig: 'tsconfig.json',
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_WEB3FORMS_KEY': '""', 'process.env.NEXT_PUBLIC_SITE_URL': '""' }, logLevel: 'error',
})
const dir = '.next/static/chunks/'
const css = readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => readFileSync(dir + f, 'utf8')).join('\n')
  .replace(/url\(["']?([^)"']*?([\w.-]+\.woff2))["']?\)/g, (_, __, f) => `url(${uri('.next/static/media/' + f)})`)
mkdirSync('preview', { recursive: true })
const safe = (s) => s.replace(/<\/script/gi, '<\\/script')
const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>DEMEU – предпросмотр редизайна</title><style>${css}</style></head><body><div id="app"></div><script>window.__DEMEU_ASSETS=${JSON.stringify(assets)}</script><script>${safe(js.outputFiles[0].text)}</script></body></html>`
writeFileSync('preview/demeu-preview.html', html); console.log('preview', (html.length / 1e6).toFixed(1), 'MB')
