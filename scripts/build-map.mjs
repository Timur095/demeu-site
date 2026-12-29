// Projects Natural Earth outlines (public domain, via world-atlas) to a compact JSON for the 3D map.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { feature } from 'topojson-client'
import * as simp from 'topojson-simplify'
import { geoConicEqualArea } from 'd3-geo'
const require = createRequire(import.meta.url)
let topo = JSON.parse(readFileSync(require.resolve('world-atlas/countries-50m.json')))
topo = simp.presimplify(topo); topo = simp.simplify(topo, 0.035)
const proj = geoConicEqualArea().parallels([38, 58]).rotate([-68, 0]).center([0, 48]).scale(13).translate([0, 0])
const P = (c) => { const [x, y] = proj(c); return [x, -y] }
const EXT = [-15, -8.5, 16, 10.5]
const clip = (ring) => {
  const edges = [[0, EXT[0], 1], [0, EXT[2], -1], [1, EXT[1], 1], [1, EXT[3], -1]]
  for (const [ax, v, s] of edges) {
    const out = []
    ring.forEach((b, i) => { const a = ring[(i + ring.length - 1) % ring.length], ia = (a[ax] - v) * s >= 0, ib = (b[ax] - v) * s >= 0
      if (ia !== ib) { const t = (v - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) }
      if (ib) out.push(b) }); ring = out
  } return ring
}
const area = (r) => Math.abs(r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2)
const flat = (r) => r.flatMap(([x, y]) => [+x.toFixed(3), +y.toFixed(3)])
const NET = { Kazakhstan: 2, Russia: 1, China: 1, Uzbekistan: 1, Kyrgyzstan: 1, Tajikistan: 1, Turkmenistan: 1, Germany: 1, Turkey: 1 }
const countries = []
for (const f of feature(topo, topo.objects.countries).features) {
  const kz = f.properties.name === 'Kazakhstan'
  const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((poly) => poly.map((ring) => clip(ring.slice(0, -1).map(P))).filter((r) => r.length > 3 && area(r) > (kz ? 0.001 : 0.012))).filter((p) => p.length)
  if (polys.length) countries.push({ n: f.properties.name, k: NET[f.properties.name] ?? 0, p: polys.map((p) => p.map(flat)) })
}
// Cities and links are taken one-to-one from the current demeu.pro map. Do not add unconfirmed routes here.
const geo = { almaty: [76.9286, 43.222], beijing: [116.4074, 39.9042], shanghai: [121.4737, 31.2304], moscow: [37.6173, 55.7558], spb: [30.3086, 59.9375], yekaterinburg: [60.5975, 56.8389], novosibirsk: [82.9204, 55.0084], vladivostok: [131.8869, 43.1155], berlin: [13.405, 52.52], istanbul: [28.9784, 41.0082], tashkent: [69.2401, 41.2995], bishkek: [74.59, 42.87], dushanbe: [68.7772, 38.5598], ashgabat: [58.3261, 37.9601] }
const cities = Object.fromEntries(Object.entries(geo).map(([k, c]) => [k, P(c).map((v) => +v.toFixed(3))]))
mkdirSync('src/data', { recursive: true }); mkdirSync('public/data', { recursive: true })
const out = JSON.stringify({ countries }); writeFileSync('public/data/map.json', out); writeFileSync('src/data/cities.json', JSON.stringify(cities, null, 1))
console.log(countries.length, 'countries', (out.length / 1024).toFixed(0), 'KB', cities)
