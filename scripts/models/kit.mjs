// Small modelling kit: builds geometry with three.js and writes compact GLB files.
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import wawoff2 from 'wawoff2'
import * as opentypeNS from 'opentype.js'
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRMaterialsEmissiveStrength, KHRMaterialsClearcoat } from '@gltf-transform/extensions'
import { reorder, quantize, dedup, weld } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const woff = Buffer.from(await wawoff2.decompress(readFileSync(require.resolve('@fontsource/geologica/files/geologica-latin-700-normal.woff2'))))
const opentype = opentypeNS.default ?? opentypeNS
const face = opentype.parse(woff.buffer.slice(woff.byteOffset, woff.byteOffset + woff.length))
const font = {
  generateShapes(str, size) {
    const sp = new THREE.ShapePath()
    for (const c of face.getPath(str, 0, 0, size * 1.38).commands) {
      if (c.type === 'M') sp.moveTo(c.x, -c.y); else if (c.type === 'L') sp.lineTo(c.x, -c.y)
      else if (c.type === 'Q') sp.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y); else if (c.type === 'C') sp.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y)
    }
    return sp.toShapes()
  },
}

/** name: [hex, metalness, roughness, emissiveHex?, emissiveStrength?, clearcoat?] */
export const MATERIALS = {
  paint: ['#ffffff', 0.25, 0.42, null, 0, 0.5],
  navy: ['#1b2f78', 0.35, 0.34, null, 0, 0.8],
  blue: ['#2563eb', 0.3, 0.32, null, 0, 0.8],
  violet: ['#7c3aed', 0.3, 0.32, null, 0, 0.8],
  white: ['#e6eaf5', 0.15, 0.35, null, 0, 0.7],
  steel: ['#8b93a8', 0.9, 0.36],
  dark: ['#20263a', 0.55, 0.55],
  black: ['#0c0f1a', 0.35, 0.7],
  rubber: ['#0d0f16', 0.0, 0.85],
  glass: ['#0a1430', 0.6, 0.06, null, 0, 1],
  concrete: ['#3a4260', 0.05, 0.85],
  wood: ['#a07f5c', 0.0, 0.8],
  brass: ['#9d784c', 0.75, 0.35],
  lampWarm: ['#fff1d6', 0, 0.4, '#ffe2b0', 9],
  lampBlue: ['#a9c8ff', 0, 0.4, '#3b82f6', 5],
  lampViolet: ['#d9c8ff', 0, 0.4, '#8b5cf6', 5],
  lampRed: ['#ff9aa5', 0, 0.4, '#ff2e4d', 4],
}

const V = (x, y, z) => new THREE.Vector3(x, y, z)

export class Part {
  constructor(name) { this.name = name; this.bins = new Map(); this.position = [0, 0, 0] }
  add(mat, geo, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
    if (!MATERIALS[mat]) throw new Error('unknown material ' + mat)
    let g = geo.index ? geo.toNonIndexed() : geo.clone()
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    g.morphAttributes = {}
    const m = new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...s))
    g.applyMatrix4(m)
    if (m.determinant() < 0) flip(g)
    if (!this.bins.has(mat)) this.bins.set(mat, [])
    this.bins.get(mat).push(g)
    return this
  }
  /** plain box, size + centre */
  box(mat, [w, h, d], p, r) { return this.add(mat, new THREE.BoxGeometry(w, h, d), { p, r }) }
  /** box with softened edges */
  soft(mat, [w, h, d], p, rad = 0.06, r, seg = 2) {
    return this.add(mat, new RoundedBoxGeometry(w, h, d, seg, Math.min(rad, w / 2.01, h / 2.01, d / 2.01)), { p, r })
  }
  /** cylinder along an axis */
  cyl(mat, rad, len, p, axis = 'z', seg = 20, rad2 = rad, open = false) {
    const r = axis === 'x' ? [0, 0, -Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]
    return this.add(mat, new THREE.CylinderGeometry(rad2, rad, len, seg, 1, open), { p, r })
  }
  /** round bar between two points */
  bar(mat, a, b, rad = 0.02, seg = 6) {
    const A = V(...a), B = V(...b), d = B.clone().sub(A)
    const g = new THREE.CylinderGeometry(rad, rad, d.length(), seg)
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())
    g.applyQuaternion(q); const c = A.add(B).multiplyScalar(0.5)
    return this.add(mat, g, { p: [c.x, c.y, c.z] })
  }
  /** square beam between two points (truss members) */
  beam(mat, a, b, w = 0.2, h = w) {
    const A = V(...a), B = V(...b), d = B.clone().sub(A)
    const g = new THREE.BoxGeometry(d.length(), h, w)
    const m = new THREE.Matrix4(); const x = d.clone().normalize()
    const up = Math.abs(x.y) > 0.99 ? V(1, 0, 0) : V(0, 1, 0)
    const z = x.clone().cross(up).normalize(), y = z.clone().cross(x)
    m.makeBasis(x, y, z); g.applyMatrix4(m); const c = A.add(B).multiplyScalar(0.5)
    return this.add(mat, g, { p: [c.x, c.y, c.z] })
  }
  /** side profile [[x,y]...] extruded across z, centred */
  prism(mat, pts, depth, p = [0, 0, 0], bevel = 0) {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), {
      depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, steps: 1,
    })
    g.translate(0, 0, -(depth - bevel * 2) / 2)
    return this.add(mat, g, { p })
  }
  tris(mat, verts) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts.flat(), 3)); g.computeVertexNormals()
    return this.add(mat, g)
  }
  quad(mat, a, b, c, d) { return this.tris(mat, [a, b, c, a, c, d]) }
  text(mat, str, size, p, r = [0, 0, 0], depth = 0) {
    const shapes = font.generateShapes(str, size)
    const g = depth ? new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 4 }) : new THREE.ShapeGeometry(shapes, 4)
    g.computeBoundingBox(); const b = g.boundingBox
    g.translate(-(b.max.x + b.min.x) / 2, -(b.max.y + b.min.y) / 2, 0)
    return this.add(mat, g, { p, r })
  }
  /** DEMEU mark from the original SVG, flat, unit = 1 wide */
  logo(p, size, r = [0, 0, 0], body = 'white', horse = 'navy') {
    const s = size / 56, X = (x) => (x - 50) * s, Y = (y) => (50 - y) * s
    const mk = (fn) => { const sh = new THREE.Shape(); fn(sh); return new THREE.ShapeGeometry(sh, 10) }
    const o = V(0, 0, 1).applyEuler(new THREE.Euler(...r)).multiplyScalar(0.006)
    const at = (k) => [p[0] + o.x * k, p[1] + o.y * k, p[2] + o.z * k]
    this.add('brass', mk((g) => { g.moveTo(X(22), Y(34)); g.lineTo(X(43), Y(50)); g.lineTo(X(22), Y(66)); g.closePath() }), { p: at(0), r })
    this.add(body, mk((g) => { g.moveTo(X(28), Y(34)); g.lineTo(X(54), Y(34)); g.bezierCurveTo(X(68), Y(34), X(78), Y(41), X(78), Y(50)); g.bezierCurveTo(X(78), Y(59), X(68), Y(66), X(54), Y(66)); g.lineTo(X(28), Y(66)); g.closePath() }), { p: at(1), r })
    this.add(horse, mk((g) => {
      g.moveTo(X(28), Y(34)); const c = [[38, 34, 46, 39, 49, 44], [50, 46, 52, 47, 53, 47], [54, 47, 55, 49, 53, 50], [51, 51, 48, 50, 46, 49], [45, 51, 44, 54, 42, 56], [38, 61, 33, 64, 28, 66]]
      for (const [a, b, d, e, f, h] of c) g.bezierCurveTo(X(a), Y(b), X(d), Y(e), X(f), Y(h)); g.closePath()
    }), { p: at(2), r })
    return this
  }
  /** skin a list of rings (arrays of [x,y,z]) */
  loft(mat, rings, { capStart = true, capEnd = true, closed = true, axisPoint = null } = {}) {
    const n = rings[0].length, pos = [], idx = []
    rings.forEach((ring) => ring.forEach((v) => pos.push(...v)))
    const m = closed ? n : n - 1
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < m; j++) {
      const a = i * n + j, b = i * n + ((j + 1) % n), c = a + n, d = b + n
      idx.push(a, c, b, b, c, d)
    }
    // orient every face away from the axis of the skin
    const mid = (ring) => ring.reduce((s, v) => s.add(V(...v)), V(0, 0, 0)).divideScalar(n)
    const at = (i) => V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])
    let sum = 0
    for (let i = 0; i < idx.length; i += 3) {
      const a = at(idx[i]), b = at(idx[i + 1]), c = at(idx[i + 2]), axis = axisPoint ? V(a.x, axisPoint(a.x), 0) : mid(rings[Math.floor(idx[i] / n)])
      sum += b.sub(a).cross(c.sub(a)).dot(a.clone().sub(axis))
    }
    if (sum < 0) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
    this.add(mat, g)
    const cap = (ring, next) => {
      const c = mid(ring), out = c.clone().sub(mid(next)), t = []; let dot = 0
      for (let j = 0; j < n; j++) dot += V(...ring[j]).sub(c).cross(V(...ring[(j + 1) % n]).sub(c)).dot(out)
      for (let j = 0; j < n; j++) { const a = ring[j], b = ring[(j + 1) % n], m = c.toArray(); t.push(...(dot < 0 ? [m, b, a] : [m, a, b])) }
      this.tris(mat, t)
    }
    if (capStart) cap(rings[0], rings[1])
    if (capEnd) cap(rings[rings.length - 1], rings[rings.length - 2])
    return this
  }
  /** merge another part in, transformed */
  use(part, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}, map = {}) {
    for (const [mat, list] of part.bins) for (const g of list) this.add(map[mat] ?? mat, g, { p, r, s })
    return this
  }
}

function flip(g) {
  for (const k of ['position', 'normal']) {
    const a = g.attributes[k]
    for (let i = 0; i < a.count; i += 3) for (let c = 0; c < 3; c++) {
      const t = a.array[(i + 1) * 3 + c]; a.array[(i + 1) * 3 + c] = a.array[(i + 2) * 3 + c]; a.array[(i + 2) * 3 + c] = t
    }
  }
}

const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b] }

export async function writeGLB(file, parts) {
  await MeshoptEncoder.ready
  const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene()
  const emi = doc.createExtension(KHRMaterialsEmissiveStrength), coat = doc.createExtension(KHRMaterialsClearcoat)
  const mats = {}; let tris = 0
  const material = (name) => {
    if (mats[name]) return mats[name]
    const [hex, metal, rough, e, es, cc] = MATERIALS[name]
    const m = doc.createMaterial(name).setBaseColorFactor([...lin(hex), 1]).setMetallicFactor(metal).setRoughnessFactor(rough)
    if (e) { m.setEmissiveFactor(lin(e)); m.setExtension('KHR_materials_emissive_strength', emi.createEmissiveStrength().setEmissiveStrength(es)) }
    if (cc) m.setExtension('KHR_materials_clearcoat', coat.createClearcoat().setClearcoatFactor(cc).setClearcoatRoughnessFactor(0.12))
    return (mats[name] = m)
  }
  for (const part of parts) {
    const mesh = doc.createMesh(part.name)
    for (const [mat, list] of part.bins) {
      const g = mergeVertices(mergeGeometries(list, false), 1e-4); tris += g.index.count / 3
      mesh.addPrimitive(doc.createPrimitive().setMaterial(material(mat))
        .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.attributes.position.array)).setBuffer(buf))
        .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.attributes.normal.array)).setBuffer(buf))
        .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(g.index.array)).setBuffer(buf)))
    }
    scene.addChild(doc.createNode(part.name).setMesh(mesh).setTranslation(part.position))
  }
  await doc.transform(dedup(), weld(), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 8 }))
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER })
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
  const bin = await io.writeBinary(doc)
  const { writeFileSync } = await import('node:fs'); writeFileSync(file, bin)
  console.log(file.split('/').pop().padEnd(20), `${(bin.length / 1024).toFixed(0)} KB`.padStart(8), `${tris} tris`.padStart(14))
}
export { THREE }
