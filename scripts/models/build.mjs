import { Part, writeGLB, THREE } from './kit.mjs'
const OUT = new URL('../../public/models/', import.meta.url).pathname
const PI = Math.PI

/* ---------------------------------------------------------------- shared */
function wheelset(part, x, r = 0.48, gauge = 1.52) {
  for (const s of [-1, 1]) {
    part.cyl('steel', r, 0.13, [x, r, s * gauge / 2], 'z', 28)
    part.cyl('steel', r + 0.035, 0.035, [x, r, s * (gauge / 2 - 0.075)], 'z', 28)
    part.cyl('dark', r * 0.66, 0.15, [x, r, s * gauge / 2], 'z', 24)
    part.cyl('steel', r * 0.26, 0.24, [x, r, s * gauge / 2], 'z', 14)
  }
  part.cyl('dark', 0.09, gauge, [x, r, 0], 'z', 10)
}
function bogie(axles, r = 0.48) {
  const b = new Part('bogie'), half = (axles[axles.length - 1] - axles[0]) / 2
  axles.forEach((x) => wheelset(b, x, r))
  for (const s of [-1, 1]) {
    const z = s * 1.02
    b.prism('dark', [[-half - 0.45, r + 0.02], [-half - 0.3, r - 0.12], [half + 0.3, r - 0.12], [half + 0.45, r + 0.02], [half + 0.4, r + 0.26], [half * 0.35, r + 0.42], [-half * 0.35, r + 0.42], [-half - 0.4, r + 0.26]], 0.16, [0, 0, z], 0.02)
    axles.forEach((x) => { b.cyl('steel', 0.17, 0.16, [x, r, z + s * 0.1], 'z', 16); b.cyl('dark', 0.09, 0.2, [x, r, z + s * 0.12], 'z', 10) })
    for (let i = 0; i < axles.length - 1; i++) {
      const c = (axles[i] + axles[i + 1]) / 2
      for (const d of [-0.13, 0.13]) for (let k = 0; k < 5; k++) b.cyl('steel', 0.1, 0.028, [c + d, r + 0.02 + k * 0.062, z + s * 0.13], 'y', 12)
    }
  }
  b.box('dark', [0.5, 0.25, 1.9], [0, r + 0.25, 0])
  return b
}
function coupler(p, x, y, dir) {
  p.box('dark', [0.5, 0.22, 0.24], [x + dir * 0.2, y, 0]); p.soft('steel', [0.3, 0.32, 0.36], [x + dir * 0.52, y, 0], 0.05)
  p.box('steel', [0.18, 0.26, 0.12], [x + dir * 0.7, y, 0.12])
}

/* ------------------------------------------------------------ containers */
/** corrugated wall in local XY plane facing +Z */
function corrugated(p, mat, L, H, at, rot, pitch = 0.278, depth = 0.036) {
  const n = Math.round(L / pitch), step = L / n, v = [], q = (a, b, z1, z2) => {
    v.push([a, -H / 2, z1], [b, -H / 2, z2], [b, H / 2, z2], [a, -H / 2, z1], [b, H / 2, z2], [a, H / 2, z1])
  }
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + i * step
    q(x, x + step * 0.26, 0, 0); q(x + step * 0.26, x + step * 0.5, 0, -depth); q(x + step * 0.5, x + step * 0.76, -depth, -depth); q(x + step * 0.76, x + step, -depth, 0)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals()
  p.add(mat, g, { p: at, r: rot })
}
function container(L, { logo = false, detail = true } = {}) {
  const p = new Part(`container${Math.round(L * 3.28)}`), W = 2.438, H = 2.591, post = 0.14
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    p.box('paint', [post, H - 0.2, post], [x * (L / 2 - post / 2), H / 2, z * (W / 2 - post / 2)])
    if (detail) for (const y of [0.06, H - 0.06]) p.box('steel', [0.18, 0.118, 0.162], [x * (L / 2 - 0.088), y, z * (W / 2 - 0.078)])
  }
  for (const z of [-1, 1]) { p.box('paint', [L - 0.3, 0.1, 0.07], [0, H - 0.07, z * (W / 2 - 0.035)]); p.box('paint', [L - 0.3, 0.16, 0.07], [0, 0.1, z * (W / 2 - 0.035)]) }
  for (const x of [-1, 1]) { p.box('paint', [0.08, 0.12, W - 0.3], [x * (L / 2 - 0.05), H - 0.07, 0]); p.box('paint', [0.08, 0.16, W - 0.3], [x * (L / 2 - 0.05), 0.1, 0]) }
  const wl = L - post * 2, wh = H - 0.28, wy = H / 2 + 0.03
  corrugated(p, 'paint', wl, wh, [0, wy, W / 2 - 0.02], [0, 0, 0]); corrugated(p, 'paint', wl, wh, [0, wy, -W / 2 + 0.02], [0, PI, 0])
  corrugated(p, 'paint', L - 0.1, W - 0.12, [0, H - 0.035, 0], [-PI / 2, 0, 0], 0.42, 0.022)
  corrugated(p, 'paint', W - post * 2, wh, [-L / 2 + 0.02, wy, 0], [0, -PI / 2, 0], 0.25)
  // doors
  const dx = L / 2 - 0.035
  for (const z of [-1, 1]) {
    p.box('paint', [0.05, wh, W / 2 - post - 0.02], [dx, wy, z * (W / 4 - 0.06)])
    if (detail) {
      for (let k = 0; k < 4; k++) p.box('paint', [0.03, wh * 0.19, W / 2 - 0.3], [dx + 0.03, wy - wh * 0.36 + k * wh * 0.24, z * (W / 4 - 0.06)])
      for (const o of [0.24, 0.72]) {
        p.cyl('steel', 0.02, wh + 0.1, [dx + 0.075, wy, z * o], 'y', 6); p.box('steel', [0.03, 0.04, 0.3], [dx + 0.09, 1.05, z * (o + 0.1)])
        for (const y of [0.25, 0.9, 1.7, 2.35]) p.box('dark', [0.04, 0.07, 0.1], [dx + 0.06, y, z * o])
      }
    }
  }
  p.box('black', [L - 0.2, 0.05, W - 0.2], [0, 0.05, 0])
  if (detail) for (const z of [-1, 1]) for (const x of [-1.03, 1.03]) p.box('black', [0.34, 0.11, 0.02], [x, 0.1, z * (W / 2)])
  if (logo) for (const s of [1, -1]) {
    const r = [0, s > 0 ? 0 : PI, 0], z = s * (W / 2 + 0.004), big = L > 8
    p.logo([s * (big ? -3.1 : -1.75), 1.42, z], big ? 1.75 : 1.15, r, 'white', 'navy')
    p.text('white', 'DEMEU', big ? 0.98 : 0.56, [s * (big ? 0.85 : 0.6), big ? 1.6 : 1.55, z], r); p.text('white', 'TRADING AND LOGISTICS', big ? 0.255 : 0.15, [s * (big ? 0.85 : 0.6), big ? 0.86 : 1.1, z], r)
  }
  return p
}

/* ------------------------------------------------------------ locomotive */
function locomotive() {
  const p = new Part('locomotive')
  const deck = 1.62
  // frame and walkway
  p.box('dark', [19.6, 0.34, 1.5], [0, deck - 0.36, 0])
  p.soft('navy', [20.6, 0.2, 3.12], [0, deck - 0.1, 0], 0.05)
  for (const s of [-1, 1]) { p.box('lampBlue', [19.9, 0.035, 0.02], [0, deck - 0.1, s * 1.565]); p.box('steel', [20.4, 0.025, 0.5], [0, deck + 0.012, s * 1.28]) }
  // ends
  for (const d of [-1, 1]) {
    p.prism('navy', [[0, 0.75], [0.16, 0.75], [0.16, deck], [0, deck]].map(([x, y]) => [d * (10.2 + x), y]), 3.0)
    p.prism('white', [[0, 0.28], [0.34, 0.18], [0.42, 0.24], [0.2, 0.8], [0, 0.8]].map(([x, y]) => [d * (10.25 + x), y]), 2.8, [0, 0, 0], 0)
    for (let i = -3; i <= 3; i++) p.box('violet', [0.02, 0.1, 0.24], [d * 10.6, 0.52, i * 0.38], [0, 0, d * 0.35])
    coupler(p, d * 10.3, 1.06, d)
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.box('steel', [0.42, 0.04, 0.5], [d * 9.95, 0.55 + k * 0.33, s * 1.36])
    for (const s of [-1, 1]) { p.cyl('steel', 0.11, 0.12, [d * 10.4, 1.38, s * 1.12], 'x', 16); p.cyl('lampWarm', 0.088, 0.13, [d * 10.41, 1.38, s * 1.12], 'x', 16) }
  }
  // fuel tank, air tanks
  p.prism('dark', [[-3.1, 0.42], [3.1, 0.42], [3.35, 0.7], [3.35, 1.3], [-3.35, 1.3], [-3.35, 0.7]], 2.7, [0, 0, 0], 0.05)
  for (const s of [-1, 1]) { p.cyl('steel', 0.17, 3.4, [0, 1.12, s * 1.42], 'x', 14); p.box('steel', [0.5, 0.35, 0.05], [1.8, 0.75, s * 1.36]) }
  // cab: chamfered safety cab
  const cab = [[8.95, deck], [9.12, 2.7], [8.86, 3.02], [8.25, 4.28], [7.95, 4.5], [5.5, 4.5], [5.5, deck]]
  p.prism('navy', cab, 2.98, [0, 0, 0], 0.07)
  // nose and its white mask
  p.prism('navy', [[8.7, deck], [9.75, deck], [9.75, 2.5], [9.55, 2.86], [8.7, 2.98]], 1.9, [0, 0, 0], 0.08)
  p.prism('white', [[9.75, 1.75], [9.785, 1.75], [9.785, 2.46], [9.75, 2.48]], 1.55)
  p.box('violet', [0.02, 0.09, 1.55], [9.8, 1.82, 0]); p.logo([9.795, 2.17, 0], 0.62, [0, PI / 2, 0], 'navy', 'white')
  // windscreen follows the raked plane
  const wx = (y) => 8.86 + (y - 3.02) * ((8.25 - 8.86) / (4.28 - 3.02))
  for (const s of [-1, 1]) {
    const y0 = 3.14, y1 = 4.08, a = s * 0.09, b = s * 1.28, o = 0.09
    const fr = (m, i, k) => p.quad(m, [wx(y0 - i) + o * k, y0 - i, Math.min(a, b) - i], [wx(y1 + i) + o * k, y1 + i, Math.min(a, b) - i], [wx(y1 + i) + o * k, y1 + i, Math.max(a, b) + i], [wx(y0 - i) + o * k, y0 - i, Math.max(a, b) + i])
    fr('black', 0.05, 0.4); fr('glass', 0, 0.6)
    p.bar('black', [wx(3.16) + 0.09, 3.16, s * 0.9], [wx(3.85) + 0.09, 3.85, s * 0.45], 0.015)
  }
  for (const s of [-1, 1]) {
    const z = s * 1.495
    p.box('black', [1.0, 0.98, 0.03], [7.42, 3.62, z]); p.box('glass', [0.88, 0.86, 0.05], [7.42, 3.62, z])
    p.box('black', [0.78, 0.9, 0.03], [6.32, 3.62, z]); p.box('glass', [0.66, 0.78, 0.05], [6.32, 3.62, z])
    p.box('white', [3.0, 0.1, 0.02], [7.0, 2.78, z]); p.box('violet', [3.0, 0.1, 0.02], [7.0, 2.64, z])
    p.logo([s > 0 ? 6.0 : 7.95, 2.12, s * 1.5], 0.78, [0, s > 0 ? 0 : PI, 0]); p.text('white', 'DEMEU', 0.31, [s > 0 ? 7.35 : 6.6, 2.12, s * 1.505], [0, s > 0 ? 0 : PI, 0])
    p.box('dark', [0.06, 0.4, 0.22], [8.2, 3.6, s * 1.66]); p.bar('steel', [8.1, 3.6, s * 1.48], [8.2, 3.6, s * 1.66], 0.02)
    p.bar('steel', [5.45, 1.8, z * 1.01], [5.45, 3.4, z * 1.01], 0.022); p.bar('steel', [8.62, 1.8, s * 1.52], [8.62, 2.6, s * 1.52], 0.022)
  }
  // headlights and roof kit
  p.soft('dark', [0.2, 0.26, 0.66], [8.12, 4.42, 0], 0.05)
  for (const s of [-1, 1]) p.cyl('lampWarm', 0.1, 0.06, [8.23, 4.42, s * 0.15], 'x', 18)
  p.soft('white', [1.3, 0.24, 1.5], [6.6, 4.6, 0], 0.08); p.box('dark', [0.9, 0.05, 1.1], [6.6, 4.73, 0])
  for (const [x, z] of [[7.5, 0.5], [7.5, -0.5], [5.8, 0.9]]) p.bar('dark', [x, 4.5, z], [x, 4.95, z], 0.014)
  for (const z of [-0.12, 0, 0.12]) p.cyl('steel', 0.06, 0.4, [7.75, 4.58, z], 'x', 10, 0.03)
  // long hood in stepped sections
  const hood = (x0, x1, h, w, ch = 0.32) => {
    const c = (x0 + x1) / 2, L = Math.abs(x1 - x0)
    const g = new THREE.ExtrudeGeometry(new THREE.Shape([[-w / 2, deck], [w / 2, deck], [w / 2, h - ch], [w / 2 - ch, h], [-w / 2 + ch, h], [-w / 2, h - ch]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: L - 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelOffset: -0.03, bevelSegments: 1 })
    g.translate(0, 0, -(L - 0.06) / 2); p.add('navy', g, { p: [c, 0, 0], r: [0, PI / 2, 0] })
  }
  hood(5.5, 2.2, 4.3, 2.0); hood(2.2, -5.6, 4.2, 1.86); hood(-5.6, -9.7, 4.42, 2.3, 0.2)
  // radiator wings
  for (const s of [-1, 1]) {
    p.prism('navy', [[-9.4, 3.82], [-5.8, 3.82], [-5.8, 4.5], [-9.4, 4.5]], 0.36, [0, 0, s * 1.3], 0.04)
    for (let i = 0; i < 22; i++) p.box('dark', [0.05, 0.5, 0.03], [-9.2 + i * 0.152, 4.15, s * 1.49], [0, 0.5, 0])
    p.box('black', [3.3, 0.54, 0.01], [-7.6, 4.15, s * 1.478])
  }
  // hood doors, louvres, stripes
  for (const s of [-1, 1]) {
    const z = s * 0.935
    for (let i = 0; i < 10; i++) { const x = 1.75 - i * 0.76; p.box('navy', [0.68, 1.62, 0.03], [x, 2.85, z + s * 0.012]); p.box('steel', [0.03, 0.16, 0.04], [x + 0.26, 2.8, z + s * 0.03]); if (i % 3 === 1) for (let k = 0; k < 7; k++) p.box('dark', [0.5, 0.035, 0.04], [x, 3.12 + k * 0.07, z + s * 0.025], [s * 0.5, 0, 0]) }
    for (let i = 0; i < 4; i++) p.box('navy', [0.72, 1.7, 0.03], [5.05 - i * 0.8, 2.75, s * 1.012])
    for (let k = 0; k < 9; k++) p.box('dark', [2.6, 0.05, 0.04], [-7.6, 2.0 + k * 0.17, s * 1.165], [s * 0.5, 0, 0])
    p.box('white', [7.7, 0.1, 0.02], [-1.7, 2.02, z + s * 0.035]); p.box('violet', [7.7, 0.1, 0.02], [-1.7, 1.88, z + s * 0.035])
    // handrails
    const rz = s * 1.5
    p.bar('white', [-9.9, 2.66, rz], [5.3, 2.66, rz], 0.022); for (let i = 0; i <= 12; i++) p.bar('white', [-9.9 + i * 1.266, deck, rz], [-9.9 + i * 1.266, 2.66, rz], 0.018)
    p.bar('white', [10.15, deck, rz], [10.15, 2.6, rz], 0.022); p.bar('white', [10.15, 2.6, rz], [10.15, 2.6, s * 0.5], 0.022); p.bar('white', [10.15, 2.6, s * 0.5], [10.15, deck, s * 0.5], 0.022)
    p.bar('white', [-10.15, deck, rz], [-10.15, 2.6, rz], 0.022); p.bar('white', [-10.15, 2.6, rz], [-10.15, 2.6, s * 0.4], 0.022)
  }
  // roof: fans, exhaust, dynamic brake
  for (const x of [-6.5, -8.4]) { p.cyl('dark', 0.82, 0.16, [x, 4.5, 0], 'y', 32); p.cyl('steel', 0.86, 0.06, [x, 4.56, 0], 'y', 32, 0.86, true); for (let i = 0; i < 8; i++) p.box('steel', [0.72, 0.02, 0.1], [x + Math.cos(i * PI / 4) * 0.4, 4.59, Math.sin(i * PI / 4) * 0.4], [0.3, -i * PI / 4, 0]) }
  p.soft('dark', [0.9, 0.3, 0.6], [-1.6, 4.3, 0], 0.06); p.soft('dark', [1.7, 0.18, 1.2], [3.6, 4.36, 0], 0.05)
  for (let i = 0; i < 6; i++) p.box('dark', [0.08, 0.06, 1.3], [1.2 - i * 0.35, 4.22, 0])
  for (const s of [-1, 1]) p.cyl('lampRed', 0.07, 0.05, [-9.74, 3.9, s * 0.8], 'x', 12)
  const b = bogie([-1.85, 0, 1.85], 0.53)
  p.use(b, { p: [6.3, 0, 0] }); p.use(b, { p: [-6.3, 0, 0] })
  return p
}

/* ---------------------------------------------------------- flat wagon */
function wagon() {
  const p = new Part('wagon'), L = 13.6
  for (const s of [-1, 1]) {
    p.prism('navy', [[-L / 2, 0.98], [-4.2, 0.98], [-3.2, 0.62], [3.2, 0.62], [4.2, 0.98], [L / 2, 0.98], [L / 2, 1.24], [-L / 2, 1.24]], 0.16, [0, 0, s * 1.25], 0.02)
    p.box('lampViolet', [L - 0.6, 0.03, 0.02], [0, 1.17, s * 1.34])
    for (let i = 0; i < 9; i++) p.box('dark', [0.05, 0.22, 0.06], [-6 + i * 1.5, 1.08, s * 1.35])
  }
  p.box('dark', [L, 0.3, 0.5], [0, 1.05, 0]); for (let i = 0; i < 8; i++) p.box('dark', [0.14, 0.16, 2.4], [-6.3 + i * 1.8, 1.12, 0])
  for (const x of [-1, 1]) { p.box('navy', [0.14, 0.34, 2.66], [x * (L / 2 - 0.05), 1.08, 0]); coupler(p, x * L / 2, 1.06, x); for (const z of [-1, 1]) { p.box('steel', [0.18, 0.08, 0.18], [x * 5.95, 1.27, z * 1.14]); p.bar('white', [x * (L / 2 + 0.02), 0.5, z * 1.25], [x * (L / 2 + 0.02), 1.1, z * 1.25], 0.018) } }
  p.cyl('steel', 0.16, 1.5, [1.2, 0.72, 0], 'x', 12)
  const b = bogie([-0.92, 0.92], 0.475); p.use(b, { p: [4.75, 0, 0] }); p.use(b, { p: [-4.75, 0, 0] })
  return p
}

/* -------------------------------------------------------- gantry crane */
function gantry() {
  const p = new Part('gantry'), span = 23, H = 14.5, base = 9
  for (const z of [-span / 2, span / 2]) {
    p.soft('navy', [base + 2, 0.8, 0.8], [0, 1.25, z], 0.08)
    for (const x of [-1, 1]) {
      p.beam('navy', [x * base / 2, 1.5, z], [x * 2.6, H - 0.5, z], 0.7, 0.7)
      p.soft('dark', [2.0, 0.6, 0.6], [x * base / 2, 0.7, z], 0.06); for (const k of [-0.55, 0.55]) p.cyl('steel', 0.34, 0.24, [x * base / 2 + k, 0.34, z], 'z', 18)
      p.cyl('lampViolet', 0.09, 0.12, [x * (base / 2 + 1.05), 1.3, z], 'x', 10)
    }
    p.beam('navy', [-base / 2 + 0.75, 6.2, z], [base / 2 - 0.75, 6.2, z], 0.4, 0.5)
    // ladder
    const lz = z + Math.sign(z) * 0.5; for (const o of [-0.25, 0.25]) p.bar('steel', [-base / 2 + 0.1 + o, 1.6, lz], [-2.8 + o, H - 0.6, lz], 0.03)
    for (let i = 0; i < 26; i++) { const t = i / 26, x = -base / 2 + 0.1 + (base / 2 - 2.9) * t; p.bar('steel', [x - 0.25, 1.7 + t * (H - 2.4), lz], [x + 0.25, 1.7 + t * (H - 2.4), lz], 0.018) }
  }
  // twin box girders with cantilevers and truss rail
  const over = 5, G = span + over * 2
  for (const x of [-2.4, 2.4]) {
    p.soft('navy', [0.9, 1.5, G], [x, H, 0], 0.07); p.box('steel', [0.14, 0.12, G - 0.6], [x, H + 0.82, 0])
    const o = x + Math.sign(x) * 0.47
    p.box('lampBlue', [0.03, 0.06, G - 1.2], [o, H + 0.45, 0])
    for (const s of [0.95, 1.65]) p.bar('steel', [o + Math.sign(x) * 0.35, H + s, -G / 2 + 0.3], [o + Math.sign(x) * 0.35, H + s, G / 2 - 0.3], 0.025)
    for (let i = 0; i <= 16; i++) p.bar('steel', [o + Math.sign(x) * 0.35, H + 0.6, -G / 2 + 0.3 + i * (G - 0.6) / 16], [o + Math.sign(x) * 0.35, H + 1.65, -G / 2 + 0.3 + i * (G - 0.6) / 16], 0.02)
    p.box('dark', [0.6, 0.06, G - 0.4], [o + Math.sign(x) * 0.2, H + 0.6, 0])
    p.text('white', 'DEMEU', 0.8, [x + Math.sign(x) * 0.455, H - 0.12, -5.5], [0, Math.sign(x) * PI / 2, 0])
  }
  for (const z of [-G / 2 + 0.4, G / 2 - 0.4]) p.soft('navy', [5.6, 1.2, 0.7], [0, H, z], 0.06)
  for (const x of [-2.9, 2.9]) for (const z of [-9, 0, 9]) { p.soft('dark', [0.3, 0.2, 0.5], [x, H - 0.85, z], 0.03); p.box('lampWarm', [0.2, 0.03, 0.4], [x, H - 0.96, z]) }
  p.cyl('lampRed', 0.12, 0.25, [2.4, H + 1.9, G / 2 - 0.4], 'y', 10); p.cyl('lampRed', 0.12, 0.25, [2.4, H + 1.9, -G / 2 + 0.4], 'y', 10)

  const t = new Part('trolley'); t.position = [0, 0, 0]
  t.soft('white', [5.6, 0.5, 3.4], [0, H + 1.15, 0], 0.06); t.soft('navy', [3.0, 1.4, 2.4], [0, H + 2.0, 0], 0.1)
  for (const s of [-0.7, 0.7]) t.cyl('steel', 0.32, 2.2, [0, H + 0.75, s], 'x', 16)
  t.soft('navy', [1.5, 1.7, 1.5], [1.0, H - 1.7, 2.0], 0.08); t.box('glass', [1.3, 1.0, 0.04], [1.0, H - 1.6, 2.76]); t.box('glass', [0.04, 1.0, 1.3], [1.76, H - 1.6, 2.0]); t.box('lampWarm', [1.0, 0.04, 1.0], [1.0, H - 0.9, 2.0])
  const sp = new Part('spreader') // origin sits on the container roof
  sp.soft('violet', [12.1, 0.28, 0.5], [0, 0.32, 0], 0.05); sp.soft('violet', [2.6, 0.6, 1.7], [0, 0.55, 0], 0.08)
  for (const x of [-1, 1]) { sp.soft('violet', [0.4, 0.26, 2.42], [x * 5.9, 0.3, 0], 0.05); for (const z of [-1, 1]) sp.box('steel', [0.2, 0.34, 0.2], [x * 5.98, 0.12, z * 1.12]) }
  sp.box('lampBlue', [2.0, 0.05, 0.03], [0, 0.6, 0.86]); sp.box('lampBlue', [2.0, 0.05, 0.03], [0, 0.6, -0.86])
  return [p, t, sp]
}

/* --------------------------------------------------------------- truck */
function truck() {
  const p = new Part('truck')
  const wheel = (x, z, dual) => { const s = Math.sign(z), w = dual ? 0.6 : 0.34
    p.cyl('rubber', 0.52, w, [x, 0.52, z], 'z', 32); p.cyl('rubber', 0.49, w + 0.05, [x, 0.52, z], 'z', 32); p.cyl('steel', 0.31, w + 0.06, [x, 0.52, z], 'z', 24); p.cyl('dark', 0.24, w + 0.07, [x, 0.52, z], 'z', 20); p.cyl('steel', 0.11, w + 0.16, [x, 0.52, z], 'z', 12)
    for (let i = 0; i < 8; i++) p.cyl('steel', 0.022, w + 0.11, [x + Math.cos(i * PI / 4) * 0.17, 0.52 + Math.sin(i * PI / 4) * 0.17, z], 'z', 6) }
  // tractor. front at +x
  for (const z of [-0.42, 0.42]) p.box('dark', [6.0, 0.26, 0.09], [5.3, 0.95, z])
  // Cab profile, sculpted front
  const prof = [[6.35, 0.95], [6.35, 3.62], [6.7, 3.86], [7.75, 3.74], [8.28, 3.2], [8.46, 2.2], [8.52, 1.5], [8.5, 0.95]]
  p.prism('navy', prof, 2.46, [0, 0, 0], 0.09)
  // windscreen wraps the raked section
  const fx = (y) => 8.46 + (y - 2.2) * ((8.28 - 8.46) / 1.0)
  p.quad('black', [fx(2.02) + 0.02, 2.02, 1.12], [fx(2.02) + 0.02, 2.02, -1.12], [fx(3.2) + 0.02, 3.2, -1.06], [fx(3.2) + 0.02, 3.2, 1.06])
  p.quad('glass', [fx(2.1) + 0.035, 2.1, 1.05], [fx(2.1) + 0.035, 2.1, -1.05], [fx(3.12) + 0.035, 3.12, -0.99], [fx(3.12) + 0.035, 3.12, 0.99])
  p.soft('black', [0.5, 0.06, 2.3], [8.42, 3.3, 0], 0.02, [0, 0, -0.3])
  for (const s of [-1, 1]) for (const k of [0.42]) p.bar('black', [fx(2.1) + 0.06, 2.12, s * k], [fx(2.7) + 0.06, 2.72, s * (k - 0.4)], 0.014)
  // grille
  p.soft('black', [0.06, 0.62, 1.7], [8.52, 1.58, 0], 0.02); for (let i = 0; i < 5; i++) p.soft('steel', [0.05, 0.05, 1.62], [8.56, 1.34 + i * 0.12, 0], 0.02)
  p.logo([8.575, 1.98, 0], 0.42, [0, PI / 2, 0])
  // bumper, lights
  p.prism('navy', [[8.0, 0.36], [8.52, 0.36], [8.66, 0.5], [8.64, 0.98], [8.0, 1.0]], 2.5, [0, 0, 0], 0.05); p.soft('black', [0.05, 0.26, 1.2], [8.66, 0.6, 0], 0.02)
  for (const s of [-1, 1]) {
    p.soft('black', [0.14, 0.3, 0.52], [8.57, 1.14, s * 0.94], 0.04); p.soft('lampWarm', [0.08, 0.13, 0.3], [8.625, 1.17, s * 0.95], 0.03); p.box('lampBlue', [0.05, 0.025, 0.44], [8.65, 1.29, s * 0.94]); p.cyl('lampWarm', 0.055, 0.04, [8.67, 0.62, s * 0.9], 'x', 12)
    const z = s * 1.235
    p.prism('black', [[6.98, 2.16], [8.2, 2.16], [8.08, 2.95], [7.9, 3.1], [6.98, 3.1]], 0.02, [0, 0, z]); p.prism('glass', [[7.05, 2.22], [8.12, 2.22], [8.01, 2.92], [7.86, 3.03], [7.05, 3.03]], 0.05, [0, 0, z])
    p.box('dark', [0.015, 1.95, 0.02], [6.9, 2.1, z]); p.box('steel', [0.2, 0.04, 0.05], [7.1, 1.98, z + s * 0.01]); p.logo([s > 0 ? 7.05 : 8.0, 1.55, s * 1.24], 0.5, [0, s > 0 ? 0 : PI, 0]); p.text('white', 'DEMEU', 0.16, [s > 0 ? 7.8 : 7.25, 1.55, s * 1.24], [0, s > 0 ? 0 : PI, 0])
    p.box('violet', [1.9, 0.05, 0.01], [7.4, 1.25, s * 1.238])
    p.soft('navy', [0.14, 0.62, 0.26], [8.42, 2.6, s * 1.45], 0.05); p.bar('dark', [8.25, 2.92, s * 1.2], [8.42, 2.9, s * 1.42], 0.03)
    // arch and steps
    p.prism('black', [...Array(13)].map((_, i) => { const a = PI * i / 12; return [7.45 + Math.cos(a) * 0.66, 0.6 + Math.sin(a) * 0.62] }).concat([...Array(13)].map((_, i) => { const a = PI - PI * i / 12; return [7.45 + Math.cos(a) * 0.58, 0.6 + Math.sin(a) * 0.55] })), 0.42, [0, 0, s * 1.03])
    for (const y of [0.5, 0.82]) p.box('dark', [0.55, 0.05, 0.3], [8.25, y, s * 1.12])
    p.cyl('steel', 0.3, 1.25, [5.55, 0.78, s * 0.92], 'x', 22); p.box('dark', [0.05, 0.62, 0.62], [5.2, 0.78, s * 0.92]); p.box('dark', [0.05, 0.62, 0.62], [5.9, 0.78, s * 0.92])
    p.prism('navy', [[6.35, 1.0], [6.35, 3.6], [5.75, 3.6], [5.9, 1.0]], 0.05, [0, 0, s * 1.19])
    wheel(7.45, s * 1.03); wheel(3.65, s * 0.93, true)
    p.prism('black', [...Array(11)].map((_, i) => { const a = PI * i / 10; return [3.65 + Math.cos(a) * 0.68, 0.55 + Math.sin(a) * 0.62] }).concat([...Array(11)].map((_, i) => { const a = PI - PI * i / 10; return [3.65 + Math.cos(a) * 0.64, 0.55 + Math.sin(a) * 0.58] })), 0.62, [0, 0, s * 0.93])
    for (let i = 0; i < 9; i++) p.box(i % 2 ? 'dark' : 'steel', [0.95, 0.045, 0.045], [-3 + i * 0, 0.7, s * 1.1])
  }
  p.prism('navy', [[6.45, 3.55], [7.7, 3.72], [7.3, 4.02], [6.45, 4.06]], 2.1, [0, 0, 0], 0.09); for (const z of [-0.7, -0.35, 0, 0.35, 0.7]) p.box('lampBlue', [0.04, 0.035, 0.14], [7.66, 3.79, z])
  p.box('steel', [0.9, 0.08, 0.9], [3.7, 1.14, 0])
  // skeletal trailer
  for (const z of [-0.45, 0.45]) p.prism('navy', [[4.6, 1.22], [4.6, 1.36], [-7.9, 1.36], [-7.9, 0.98], [2.2, 0.98], [2.6, 1.22]], 0.12, [0, 0, z])
  for (const x of [4.5, 1.2, -1.8, -4.6, -7.8]) p.box('navy', [0.22, 0.2, 2.44], [x, 1.26, 0])
  for (const s of [-1, 1]) {
    for (const x of [-4.2, -5.5, -6.8]) wheel(x, s * 0.92, true)
    p.box('dark', [4.2, 0.03, 0.62], [-5.5, 1.12, s * 0.92]); for (const x of [-3.45, -7.5]) p.box('dark', [0.03, 0.5, 0.62], [x, 0.88, s * 0.92])
    p.box('steel', [0.14, 0.9, 0.14], [1.9, 0.72, s * 0.75]); p.box('steel', [0.36, 0.05, 0.36], [1.9, 0.26, s * 0.75])
    p.box('white', [4.2, 0.05, 0.04], [-0.9, 0.95, s * 1.16]); p.box('white', [4.2, 0.05, 0.04], [-0.9, 0.62, s * 1.16]); for (const x of [-2.9, -0.9, 1.1]) p.box('white', [0.05, 0.6, 0.05], [x, 0.82, s * 1.14])
    p.box('lampViolet', [11.6, 0.025, 0.02], [-1.7, 1.3, s * 1.235])
    p.soft('dark', [0.1, 0.2, 0.5], [-7.98, 0.86, s * 0.9], 0.02); p.box('lampRed', [0.04, 0.1, 0.36], [-8.03, 0.88, s * 0.9])
  }
  p.box('white', [0.08, 0.14, 2.4], [-7.95, 0.56, 0])
  return p // container base sits at y=1.37, x centre -1.75
}

/* ------------------------------------------------------------ aircraft */
function aircraft() {
  const p = new Part('aircraft'), N = 40
  // [x, centreY, halfHeight, halfWidth]
  const st = [[31.6, -0.75, 0.02, 0.02], [31.45, -0.72, 0.3, 0.32], [31.0, -0.62, 0.68, 0.74], [30.2, -0.46, 1.14, 1.24], [29.0, -0.26, 1.66, 1.76], [27.5, -0.1, 2.2, 2.22], [25.8, -0.02, 2.66, 2.62], [23.8, 0, 2.94, 2.92], [21.5, 0, 3.06, 3.06], [10, 0, 3.08, 3.08], [-10, 0, 3.08, 3.08], [-14, 0.08, 3.0, 3.02], [-18, 0.36, 2.72, 2.72], [-22, 0.82, 2.24, 2.24], [-26, 1.36, 1.62, 1.6], [-29.5, 1.82, 1.02, 0.92], [-31.6, 2.08, 0.58, 0.46], [-32.4, 2.16, 0.3, 0.2]]
  const ring = ([x, cy, h, w], a0 = 0, a1 = 2 * PI, k = 1, n = N, inc = false) => [...Array(n)].map((_, i) => { const a = a0 + (a1 - a0) * i / (inc ? n - 1 : n); return [x, cy + Math.sin(a) * h * k, Math.cos(a) * w * k] })
  p.loft('white', st.map((s) => ring(s)))
  // blue belly wrap and violet tail sweep, a hair proud of the skin
  const belly = st.slice(3, 17); p.loft('navy', belly.map((s) => ring(s, PI * 1.1, PI * 1.9, 1.014, 40, true)), { capStart: false, capEnd: false, closed: false, axisPoint: () => 0.5 })
  for (const s of [0, 1]) p.loft('violet', belly.map((q) => ring(q, s ? PI * 1.075 : PI * 1.9, s ? PI * 1.1 : PI * 1.925, 1.02, 5, true)), { capStart: false, capEnd: false, closed: false, axisPoint: () => 0.5 })
  // cockpit glazing
  const sk = (x) => { for (let i = 1; i < st.length; i++) if (x >= st[i][0]) { const a = st[i - 1], b = st[i], t = (x - a[0]) / (b[0] - a[0]); return a.map((v, k) => v + (b[k] - v) * t) } }
  const pt = (x, a, k = 1.02) => { const [, cy, h, w] = sk(x); return [x, cy + Math.sin(a) * h * k, Math.cos(a) * w * k] }
  for (const s of [0, 1]) { const A = (a) => (s ? PI - a : a), q = (x0, x1, a0, a1, b0, b1) => { const v = [pt(x0, A(a0)), pt(x1, A(b0)), pt(x1, A(b1)), pt(x0, A(a1))]; p.quad('glass', v[3], v[2], v[1], v[0]); p.quad('glass', ...v) }
    q(29.35, 28.3, 1.12, 1.5, 1.02, 1.5); q(29.25, 28.15, 0.72, 1.06, 0.66, 0.96); q(28.75, 27.6, 0.46, 0.66, 0.44, 0.62) }
  // surfaces from airfoil sections: [xLE, y, z, chord, thickness]
  const foil = [[0, 0], [0.012, 0.028], [0.05, 0.052], [0.15, 0.078], [0.32, 0.088], [0.55, 0.07], [0.78, 0.036], [1, 0.004], [1, -0.004], [0.78, -0.018], [0.55, -0.034], [0.32, -0.046], [0.15, -0.044], [0.05, -0.034], [0.012, -0.02]]
  const wing = (mat, secs, mirror) => { const rs = secs.map(([x, y, z, c, t, tw = 0]) => foil.map(([u, v]) => [x - u * c, y + v * t * c - u * tw, z * mirror])); p.loft(mat, mirror > 0 ? rs.map((r) => [...r].reverse()) : rs) }
  for (const s of [-1, 1]) {
    wing('white', [[9.2, -1.75, 1.5, 13.2, 1.25], [6.6, -1.45, 5, 10.6, 1.2], [2.0, -0.95, 10.4, 7.6, 1.15], [-7.2, 0.35, 23.5, 3.9, 1.05], [-11.2, 1.25, 29.3, 2.1, 1], [-12.6, 1.75, 30.9, 1.1, 0.9]], s)
    wing('navy', [[-12.6, 1.75, 30.9, 1.1, 0.9], [-13.4, 2.7, 31.5, 0.75, 0.8], [-14.2, 3.9, 31.9, 0.4, 0.7]], s)
    wing('white', [[-24.2, 1.6, 0.8, 6.2, 1], [-27.6, 2.1, 5.4, 4, 0.95], [-31.2, 2.7, 10.4, 1.9, 0.9]], s)
    // flap fairings
    for (const [x, y, z] of [[-2.6, -1.5, 6.2], [-4.6, -0.95, 12.6], [-7.2, -0.3, 18.4]]) p.add('white', new THREE.SphereGeometry(1, 12, 8), { p: [x, y, s * z], s: [2.1, 0.28, 0.24] })
    // engine
    const ex = 7.2, ey = -3.15, ez = s * 9.6
    const prof = [[0.0, 1.5], [0.12, 1.66], [0.6, 1.82], [1.9, 1.86], [3.4, 1.72], [4.7, 1.42]]
    const lathe = (mat, pr, side) => p.add(mat, new THREE.LatheGeometry(pr.map(([a, r]) => new THREE.Vector2(r, -a)), 36), { p: [ex, ey, ez], r: [0, 0, -PI / 2], s: side ? [1, 1, 1] : [1, 1, 1] })
    lathe('navy', prof.slice(2)); lathe('steel', prof.slice(0, 3)); lathe('dark', [[1.4, 1.42], [0.5, 1.44], [0.1, 1.5], [0, 1.52]])
    p.cyl('black', 1.42, 0.1, [ex - 1.0, ey, ez], 'x', 36); for (let i = 0; i < 20; i++) { const a = i * PI / 10; p.box('steel', [0.05, 0.98, 0.17], [ex - 0.86, ey + Math.cos(a) * 0.82, ez + Math.sin(a) * 0.82], [a, 0.5, 0]) }
    p.add('steel', new THREE.ConeGeometry(0.42, 0.8, 20), { p: [ex - 0.55, ey, ez], r: [0, 0, -PI / 2] }); lathe('steel', [[4.4, 1.12], [6.0, 0.72]]); p.add('dark', new THREE.ConeGeometry(0.58, 1.7, 20), { p: [ex - 6.2, ey, ez], r: [0, 0, PI / 2] })
    p.prism('white', [[ex - 1.0, ey + 1.7], [ex - 2.6, ey + 2.35], [ex - 8.6, ey + 2.0], [ex - 5.2, ey + 1.0]], 0.34, [0, 0, ez], 0.04)
    p.add(s > 0 ? 'lampBlue' : 'lampRed', new THREE.SphereGeometry(0.16, 10, 8), { p: [-12.0, 1.75, s * 30.8] })
    p.logo([s > 0 ? 12.0 : 19.4, 0.75, s * 3.14], 2.5, [0, s > 0 ? 0 : PI, 0], 'navy', 'white'); p.text('navy', 'DEMEU', 1.5, [s > 0 ? 17.2 : 13.8, 0.8, s * 3.14], [0, s > 0 ? 0 : PI, 0])
    // main deck cargo door outline
    for (const [w, h, x, y] of [[0.05, 2.7, -4, 0.9], [0.05, 2.7, -7.8, 0.9]]) p.box('dark', [w, h, 0.02], [x, y, s * 3.0], [-s * 0.3, 0, 0])
  }
  // fin
  const fin = (mat, secs, k = 1) => p.loft(mat, secs.map(([x, y, c, t]) => foil.map(([u, v]) => [x - u * c, y, v * t * c * k])).map((r) => r))
  fin('navy', [[-19.8, 2.6, 10.4, 0.9], [-23.6, 5, 7.6, 0.95], [-29.4, 11.6, 4.3, 0.9], [-30.1, 12.3, 3.6, 0.7]])
  for (const s of [-1, 1]) p.logo([-28.4, 7.7, s * 0.5], 3.3, [0, s > 0 ? 0 : PI, 0])
  p.add('white', new THREE.SphereGeometry(1, 24, 14), { p: [0.5, -2.35, 0], s: [9.5, 1.35, 2.9] })
  p.add('lampRed', new THREE.SphereGeometry(0.16, 10, 8), { p: [2, 3.2, 0] })
  return p
}

/* ----------------------------------------------------------- warehouse */
function warehouse() {
  const p = new Part('warehouse'), L = 34, D = 16, H = 8.5
  p.box('concrete', [L + 1, 1.1, D + 1], [0, 0.55, 0])
  corrugated(p, 'navy', L, H - 1.1, [0, H / 2 + 0.55, D / 2], [0, 0, 0], 0.5, 0.06); corrugated(p, 'navy', L, H - 1.1, [0, H / 2 + 0.55, -D / 2], [0, PI, 0], 0.5, 0.06)
  corrugated(p, 'navy', D, H - 1.1, [L / 2, H / 2 + 0.55, 0], [0, PI / 2, 0], 0.5, 0.06); corrugated(p, 'navy', D, H - 1.1, [-L / 2, H / 2 + 0.55, 0], [0, -PI / 2, 0], 0.5, 0.06)
  p.prism('dark', [[-D / 2 - 0.4, H], [D / 2 + 0.4, H], [D / 2 + 0.4, H + 0.35], [0, H + 1.5], [-D / 2 - 0.4, H + 0.35]].map(([a, b]) => [a, b]), 0.01)
  const roof = new THREE.ExtrudeGeometry(new THREE.Shape([[-D / 2 - 0.4, H], [D / 2 + 0.4, H], [D / 2 + 0.4, H + 0.4], [0, H + 1.6], [-D / 2 - 0.4, H + 0.4]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: L + 0.6, bevelEnabled: false }); roof.translate(0, 0, -(L + 0.6) / 2); p.add('dark', roof, { r: [0, PI / 2, 0] })
  const slope = Math.atan(1.2 / (D / 2 + 0.4))
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) p.box('lampBlue', [2.6, 0.05, 3.4], [-13.5 + i * 5.4, H + 1.03, s * 4.1], [s * slope, 0, 0])
  p.box('lampBlue', [L, 0.09, 0.05], [0, H - 0.15, D / 2 + 0.43]); p.box('lampBlue', [0.05, 0.09, D], [L / 2 + 0.33, H - 0.15, 0])
  for (let i = 0; i < 7; i++) { const x = -13.8 + i * 4.1
    p.box('black', [3.1, 3.7, 0.3], [x, 2.95, D / 2 + 0.05]); if (i === 2 || i === 4) { p.box('lampWarm', [2.5, 3.1, 0.05], [x, 2.75, D / 2 + 0.2]) } else for (let k = 0; k < 6; k++) p.box('white', [2.5, 0.48, 0.06], [x, 1.4 + k * 0.52, D / 2 + 0.2])
    p.soft('dark', [2.9, 0.3, 0.7], [x, 0.85, D / 2 + 0.75], 0.05); p.box('lampWarm', [0.6, 0.06, 0.2], [x, 5.15, D / 2 + 0.35]); p.box('dark', [3.3, 0.12, 1.2], [x, 5.3, D / 2 + 0.6]) }
  p.logo([10.4 - 4.2, 6.9, D / 2 + 0.08], 1.9); p.text('white', 'DEMEU', 1.05, [10.2, 6.9, D / 2 + 0.08])
  p.soft('glass', [6, 6.4, 0.3], [L / 2 - 3, 4.6, -D / 2 - 0.1], 0.05); p.soft('glass', [0.3, 5.4, 6.5], [L / 2 + 0.1, 4.0, 3], 0.05); for (let i = 0; i < 5; i++) p.box('white', [0.06, 5.4, 0.08], [L / 2 + 0.29, 4.0, 0.2 + i * 1.4]); for (const y of [2.6, 4.3]) p.box('white', [0.06, 0.08, 6.5], [L / 2 + 0.29, y, 3])
  return p
}

/* ----------------------------------------------- forklift, racking, pallet */
function pallet(load = 2) {
  const p = new Part('pallet')
  for (const z of [-0.36, 0, 0.36]) p.box('wood', [1.2, 0.09, 0.1], [0, 0.055, z]); for (let i = 0; i < 6; i++) p.box('wood', [0.14, 0.022, 0.82], [-0.52 + i * 0.208, 0.112, 0])
  for (let l = 0; l < load; l++) for (const x of [-0.29, 0.29]) for (const z of [-0.2, 0.2]) { p.soft('wood', [0.56, 0.4, 0.385], [x, 0.33 + l * 0.41, z], 0.015, undefined, 1); p.box('white', [0.57, 0.03, 0.08], [x, 0.33 + l * 0.41, z]) }
  p.box('violet', [1.17, 0.035, 0.81], [0, 0.35 + (load - 1) * 0.41 + 0.05, 0])
  return p
}
function forklift() {
  const p = new Part('forklift')
  p.prism('violet', [[-1.15, 0.32], [0.75, 0.32], [0.75, 0.62], [0.1, 0.72], [0.0, 1.05], [-1.0, 1.08], [-1.25, 0.85]], 1.05, [0, 0, 0], 0.05); p.prism('dark', [[-1.45, 0.4], [-1.05, 0.3], [-1.05, 1.12], [-1.35, 0.98]], 1.08, [0, 0, 0], 0.06)
  for (const z of [-0.5, 0.5]) { p.cyl('rubber', 0.32, 0.24, [0.55, 0.32, z], 'z', 22); p.cyl('steel', 0.18, 0.26, [0.55, 0.32, z], 'z', 14); p.cyl('rubber', 0.25, 0.2, [-0.95, 0.25, z], 'z', 20); p.cyl('steel', 0.13, 0.22, [-0.95, 0.25, z], 'z', 12)
    p.bar('dark', [0.55, 0.62, z * 0.94], [0.2, 2.15, z * 0.94], 0.035); p.bar('dark', [-1.05, 1.05, z * 0.94], [-0.85, 2.15, z * 0.94], 0.035); p.beam('steel', [0.98, 0.1, z * 0.72], [0.98, 2.35, z * 0.72], 0.08, 0.12); p.box('steel', [1.15, 0.045, 0.12], [1.65, 0.14, z * 0.5]); p.cyl('lampWarm', 0.06, 0.04, [0.3, 2.05, z * 0.8], 'x', 10) }
  p.box('dark', [1.15, 0.06, 1.05], [-0.32, 2.18, 0]); p.box('steel', [0.06, 0.5, 0.9], [1.08, 0.42, 0]); p.box('steel', [0.08, 0.08, 0.76], [0.98, 2.32, 0]); p.soft('black', [0.5, 0.14, 0.5], [-0.45, 1.16, 0], 0.05); p.soft('black', [0.14, 0.55, 0.48], [-0.75, 1.42, 0], 0.05, [0, 0, 0.15]); p.bar('dark', [0.35, 0.7, 0], [0.12, 1.32, 0], 0.03); p.cyl('black', 0.17, 0.03, [0.1, 1.35, 0], 'y', 18); p.cyl('lampBlue', 0.05, 0.1, [-0.85, 2.26, 0], 'y', 10)
  return p
}
function racking() {
  const p = new Part('racking'), a = pallet(2), b = pallet(1)
  for (const x of [-2.9, 0, 2.9]) for (const z of [-0.5, 0.5]) { p.box('blue', [0.1, 5.2, 0.08], [x, 2.6, z]) }
  for (const x of [-2.9, 0, 2.9]) for (let k = 0; k < 5; k++) p.bar('blue', [x, 0.2 + k, k % 2 ? -0.5 : 0.5], [x, 1.2 + k > 5.2 ? 5.2 : 1.2 + k, k % 2 ? 0.5 : -0.5], 0.02)
  for (const y of [1.65, 3.3, 4.95]) for (const z of [-0.5, 0.5]) { p.box('violet', [5.9, 0.13, 0.05], [0, y - 0.07, z]) }
  let i = 0; for (const y of [0, 1.65, 3.3]) for (const x of [-2.2, -0.75, 0.75, 2.2]) { if (i !== 6) p.use((i * 7) % 3 ? a : b, { p: [x, y, 0], r: [0, PI / 2, 0], s: [0.95, 1, 1] }); i++ }
  return p
}

/* ----------------------------------------------- icons for advantages */
function icons() {
  const mk = (name, fn) => { const p = new Part(name); fn(p); return p }
  const tube = (p, mat, pts, r) => p.add(mat, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 60, r, 10))
  const ball = (p, mat, r, at) => p.add(mat, new THREE.SphereGeometry(r, 28, 18), { p: at })
  const pin = (p, mat, [x, y, z], k = 1) => { p.add(mat, new THREE.LatheGeometry([[0, 0], [0.1, 0.16], [0.22, 0.38], [0.27, 0.56], [0.24, 0.72], [0.14, 0.82], [0, 0.85]].map(([a, b]) => new THREE.Vector2(a * k, b * k)), 28), { p: [x, y, z] }); ball(p, 'white', 0.13 * k, [x, y + 0.56 * k, z + 0.18 * k]) }
  return [
    mk('experience', (p) => { p.text('blue', '5', 1.35, [-0.28, 0, -0.18], [0, 0, 0], 0.36); p.text('violet', '+', 0.85, [0.66, 0.2, -0.1], [0, 0, 0], 0.26); p.add('steel', new THREE.TorusGeometry(1.12, 0.035, 10, 80, PI * 1.55), { r: [0, 0, 0.5] }); ball(p, 'lampBlue', 0.075, [1.12 * Math.cos(0.5), 1.12 * Math.sin(0.5), 0]) }),
    mk('individual', (p) => { [[-0.62, 0.32, 'blue'], [0, -0.3, 'violet'], [0.62, 0.1, 'blue']].forEach(([x, y, m]) => { p.soft('dark', [0.16, 1.9, 0.12], [x, 0, 0], 0.06); p.soft('steel', [0.05, 1.7, 0.05], [x, 0, 0.06], 0.02); p.cyl(m, 0.25, 0.28, [x, y, 0.12], 'z', 36); p.cyl('white', 0.1, 0.3, [x, y, 0.13], 'z', 24) }) }),
    mk('network', (p) => { ball(p, 'blue', 0.36, [0, 0, 0]); [[-0.95, 0.5, 0.1], [0.9, 0.62, -0.2], [0.98, -0.45, 0.25], [-0.2, -0.98, 0.15], [-0.9, -0.42, -0.35], [0.05, 0.98, 0.3]].forEach((q, i) => { ball(p, i % 2 ? 'violet' : 'white', 0.17, q); p.bar('steel', [0, 0, 0], q, 0.035, 10) }); p.bar('lampBlue', [-0.95, 0.5, 0.1], [0.05, 0.98, 0.3], 0.014); p.bar('lampBlue', [0.9, 0.62, -0.2], [0.98, -0.45, 0.25], 0.014) }),
    mk('route', (p) => { p.soft('dark', [2.1, 0.1, 1.5], [0, -0.62, 0], 0.05); tube(p, 'lampBlue', [[-0.75, -0.52, 0.45], [-0.3, -0.52, 0.55], [0, -0.52, 0], [0.25, -0.52, -0.45], [0.75, -0.52, -0.4]], 0.035); tube(p, 'steel', [[-0.75, -0.54, 0.45], [-0.7, -0.54, -0.35], [0, -0.54, -0.6], [0.75, -0.54, -0.4]], 0.02); pin(p, 'violet', [-0.75, -0.55, 0.45], 1.25); pin(p, 'blue', [0.75, -0.55, -0.4], 1.6) }),
    mk('support', (p) => { p.use(container(6.058, { logo: true, detail: true }), { p: [0, -0.3, 0], s: [0.23, 0.23, 0.23] }, { paint: 'blue' }); for (const [r, m, t] of [[1.1, 'steel', 0.03], [1.22, 'lampViolet', 0.014]]) p.add(m, new THREE.TorusGeometry(r, t, 10, 90), { r: [PI / 2 - 0.3, 0.12, 0] }); ball(p, 'white', 0.11, [0.93, 0.35, 0.5]) }),
    mk('legal', (p) => { p.cyl('steel', 0.05, 1.7, [0, -0.05, 0], 'y', 18); p.cyl('blue', 0.5, 0.12, [0, -0.92, 0], 'y', 40, 0.42); p.cyl('violet', 0.3, 0.1, [0, -0.82, 0], 'y', 40, 0.24); ball(p, 'violet', 0.12, [0, 0.86, 0]); p.bar('steel', [-0.85, 0.72, 0], [0.85, 0.72, 0], 0.045, 14); for (const s of [-1, 1]) { const x = s * 0.82; for (let k = 0; k < 3; k++) { const a = k * PI * 2 / 3 + 0.5; p.bar('white', [x, 0.72, 0], [x + Math.cos(a) * 0.36, -0.12, Math.sin(a) * 0.36], 0.012) } p.add('blue', new THREE.LatheGeometry([[0, -0.2], [0.2, -0.17], [0.34, -0.06], [0.4, 0.04], [0.37, 0.04], [0.3, -0.04], [0, -0.14]].map(([a, b]) => new THREE.Vector2(a, b)), 36), { p: [x, -0.14, 0] }) } }),
  ]
}

await Promise.all([
  writeGLB(OUT + 'icons.glb', icons()),
  writeGLB(OUT + 'locomotive.glb', [locomotive()]), writeGLB(OUT + 'wagon.glb', [wagon()]),
  writeGLB(OUT + 'container40.glb', [container(12.192, { logo: true })]), writeGLB(OUT + 'container20.glb', [container(6.058, { logo: true })]),
  writeGLB(OUT + 'container-lite.glb', [container(12.192, { detail: false })]),
  writeGLB(OUT + 'gantry.glb', gantry()), writeGLB(OUT + 'truck.glb', [truck()]), writeGLB(OUT + 'aircraft.glb', [aircraft()]),
  writeGLB(OUT + 'warehouse.glb', [warehouse()]), writeGLB(OUT + 'handling.glb', [pallet(2), forklift(), racking()]),
])
