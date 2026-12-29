'use client'
import { use, useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { Tier } from '@/lib/quality'
import { asset } from '@/lib/asset'
import { useReducedMotion } from '@/lib/motion'
import { CITIES, CITY_IDS, pathTo, ROUTES, type CityId } from '@/lib/routes'
import { damp, flowMaterial, Halo, NightEnv, step } from './kit'

type MapData = { countries: { n: string; k: 0 | 1 | 2; p: number[][][] }[] }
let data: Promise<MapData> | null = null
const load = (): Promise<MapData> => (data ??= fetch(asset('/data/map.json')).then((r) => { if (!r.ok) throw new Error('map ' + r.status); return r.json() }))

const LEVEL = { 0: 0.05, 1: 0.14, 2: 0.34 } as const
const kzTop = LEVEL[2]
const levelOf = (c: CityId) => (c === 'almaty' ? kzTop : LEVEL[1])
const at = (c: CityId, up = 0) => new THREE.Vector3(CITIES[c][0], levelOf(c) + up, -CITIES[c][1])

function Lands() {
  const { countries } = use(load())
  const built = useMemo(() => countries.map((c) => {
    const shapes = c.p.map((poly) => {
      const pts = (r: number[]) => Array.from({ length: r.length / 2 }, (_, i) => new THREE.Vector2(r[i * 2], r[i * 2 + 1]))
      const s = new THREE.Shape(pts(poly[0])); poly.slice(1).forEach((h) => s.holes.push(new THREE.Path(pts(h)))); return s
    })
    const h = LEVEL[c.k], geo = new THREE.ExtrudeGeometry(shapes, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2)
    const seg: number[] = []
    c.p.forEach((poly) => poly.forEach((r) => { const n = r.length / 2; for (let i = 0; i < n; i++) { const j = (i + 1) % n; seg.push(r[i * 2], h + 0.004, -r[i * 2 + 1], r[j * 2], h + 0.004, -r[j * 2 + 1]) } }))
    const line = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(seg, 3))
    return { ...c, geo, line, seg }
  }), [countries])
  return (
    <>
      {built.map((c, i) => (
        <group key={c.n + i}>
          <mesh geometry={c.geo} castShadow={c.k === 2} receiveShadow>
            <meshStandardMaterial attach="material-0" color={['#0d1533', '#1a2450', '#2a43b8'][c.k]} metalness={0.35} roughness={0.55} emissive={c.k === 2 ? '#2a1f9a' : '#000000'} emissiveIntensity={0.5} />
            <meshStandardMaterial attach="material-1" color={['#0c1430', '#1d2c74', '#7c3aed'][c.k]} metalness={0.2} roughness={0.4} emissive={['#000000', '#1b2a8a', '#6d28d9'][c.k]} emissiveIntensity={c.k === 2 ? 1.1 : 0.4} />
          </mesh>
          {c.k === 2
            ? <Line points={c.seg.reduce<[number, number, number][]>((a, _, j) => (j % 3 ? a : [...a, [c.seg[j], c.seg[j + 1], c.seg[j + 2]]]), [])} segments color="#b9a5ff" lineWidth={2} toneMapped={false} />
            : <lineSegments geometry={c.line}><lineBasicMaterial color={c.k ? '#5b7bff' : '#2b3b78'} transparent opacity={c.k ? 0.75 : 0.55} /></lineSegments>}
        </group>
      ))}
    </>
  )
}

const curves = ROUTES.map((r) => {
  const a = at(r.from, 0.03), b = at(r.to, 0.03), d = a.distanceTo(b), m = a.clone().lerp(b, 0.5); m.y += 0.35 + d * 0.3
  return new THREE.QuadraticBezierCurve3(a, m, b)
})

function Route({ i, on, still, grow }: { i: number; on: boolean; still: boolean; grow: RefObject<number> }) {
  const asia = ROUTES[i].kind === 'asia', curve = curves[i], length = useMemo(() => curve.getLength(), [curve])
  const mat = useMemo(() => flowMaterial(asia ? '#4f8bff' : '#9d6bff', { speed: 0.9 / length, repeat: 1, base: 0.5, gain: 1.8 }), [asia, length])
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 72, 0.021, 7), [curve])
  const cargo = useRef<THREE.Group>(null), t = useRef((i * 0.37) % 1)
  const p = useMemo(() => new THREE.Vector3(), []), q = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, d) => {
    const dt = step(d), u = mat.uniforms
    u.uT.value += dt; u.uA.value = damp(u.uA.value, on ? 1 : 0.14, 6, Math.min(d, 0.05)); u.uGrow.value = still ? 1 : grow.current
    if (!still) t.current = (t.current + (dt * 0.75) / length) % 1
    curve.getPoint(t.current, p); curve.getPoint(Math.min(1, t.current + 0.01), q)
    cargo.current!.position.copy(p); cargo.current!.lookAt(q)
    cargo.current!.scale.setScalar(on && t.current < u.uGrow.value ? Math.min(1, Math.sin(t.current * Math.PI) * 5) : 0.0001)
  })
  return (
    <>
      <mesh geometry={geo} material={mat} />
      <group ref={cargo}><mesh><boxGeometry args={[0.075, 0.08, 0.2]} /><meshStandardMaterial color="#ffffff" emissive={asia ? '#79a6ff' : '#b79bff'} emissiveIntensity={1.6} /></mesh><Halo position={[0, 0, 0]} color={asia ? '#4f8bff' : '#9d6bff'} size={0.55} /></group>
    </>
  )
}

function City({ id, on, active, onPick }: { id: CityId; on: boolean; active: boolean; onPick: (c: CityId) => void }) {
  const hub = id === 'almaty', ring = useRef<THREE.Mesh>(null), t = useRef(CITIES[id][0]), pos = useMemo(() => at(id, 0.012), [id]), r = hub ? 0.13 : 0.075
  useFrame((_, d) => { t.current += step(d); const k = (t.current * 0.5) % 1, m = ring.current!; m.scale.setScalar(1 + k * (hub ? 2.6 : 1.9)); (m.material as THREE.MeshBasicMaterial).opacity = (1 - k) * (on ? 0.8 : 0.15) })
  return (
    <group position={pos}>
      <mesh rotation-x={-Math.PI / 2}><circleGeometry args={[r, 32]} /><meshBasicMaterial color={hub ? '#ffffff' : active ? '#ffffff' : '#c4b5fd'} toneMapped={false} transparent opacity={on ? 1 : 0.4} /></mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position-y={0.004}><ringGeometry args={[r * 1.25, r * 1.45, 40]} /><meshBasicMaterial color={hub ? '#a5c0ff' : '#a78bfa'} transparent depthWrite={false} toneMapped={false} /></mesh>
      {(hub || active) && <mesh position-y={0.45}><cylinderGeometry args={[0.012, 0.03, 0.9, 10, 1, true]} /><meshBasicMaterial color={hub ? '#8fb2ff' : '#c4b5fd'} transparent opacity={0.75} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>}
      <Halo position={[0, 0.03, 0]} color={hub ? '#5f8bff' : '#8b5cf6'} size={hub ? 1.5 : 0.6} opacity={on ? 0.85 : 0.2} />
      <mesh visible={false} onClick={(e) => { e.stopPropagation(); onPick(id) }} onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}><sphereGeometry args={[0.32, 8, 6]} /></mesh>
    </group>
  )
}

export type MapApi = { zoom: (k: number) => void; reset: () => void }

/** Moves the HTML labels so text stays sharp and readable by screen readers. */
function Labels({ refs }: { refs: RefObject<Partial<Record<CityId, HTMLElement | null>>> }) {
  const { camera, size } = useThree(), v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    for (const id of CITY_IDS) {
      const el = refs.current[id]; if (!el) continue
      v.copy(at(id, 0.05)).project(camera)
      el.style.transform = `translate(${((v.x + 1) / 2 * size.width).toFixed(1)}px, ${((1 - v.y) / 2 * size.height).toFixed(1)}px)`
      el.style.visibility = Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.97 && v.z < 1 ? 'visible' : 'hidden'
    }
  })
  return null
}

export default function MapScene({ tier, city, onPick, labels, api }: { tier: Tier; city: CityId | null; onPick: (c: CityId | null) => void; labels: RefObject<Partial<Record<CityId, HTMLElement | null>>>; api: RefObject<MapApi | null> }) {
  const still = useReducedMotion(), grow = useRef(0), { camera, size, invalidate, gl } = useThree()
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null), want = useRef<number | null>(null)
  const home = useMemo(() => {
    const a = size.width / size.height
    return a > 1.5 ? { p: new THREE.Vector3(1.4, 9.4, 9.6), t: new THREE.Vector3(1.4, 0, -0.1) } : a > 0.9 ? { p: new THREE.Vector3(0.9, 11, 11), t: new THREE.Vector3(0.9, 0, 0) } : { p: new THREE.Vector3(0.6, 13, 12), t: new THREE.Vector3(0.6, 0, 0.1) }
  }, [size.width, size.height])
  const lit = useMemo(() => (city && city !== 'almaty' ? new Set(pathTo(city)) : null), [city])
  const cityOn = (c: CityId) => !lit || c === 'almaty' || [...lit].some((i) => ROUTES[i].from === c || ROUTES[i].to === c)

  useEffect(() => { camera.position.copy(home.p); controls.current?.target.copy(home.t); controls.current?.update(); invalidate() }, [camera, home, invalidate])
  useEffect(() => { invalidate() }, [city, invalidate])
  useEffect(() => {
    api.current = {
      zoom: (k) => { const c = controls.current!; want.current = THREE.MathUtils.clamp((want.current ?? c.getDistance()) * k, c.minDistance, c.maxDistance); invalidate() },
      reset: () => { want.current = null; camera.position.copy(home.p); controls.current!.target.copy(home.t); controls.current!.update(); invalidate() },
    }
    // The page must keep scrolling with the wheel; zoom is on the buttons, pinch and Ctrl + wheel.
    const host = gl.domElement.parentElement!, wheel = (e: WheelEvent) => { if (!e.ctrlKey) e.stopPropagation() }
    host.addEventListener('wheel', wheel, { capture: true, passive: true }); gl.domElement.style.touchAction = 'pan-y'
    return () => host.removeEventListener('wheel', wheel, { capture: true })
  }, [api, camera, gl, home, invalidate])

  useFrame((_, d) => {
    grow.current = Math.min(1.02, grow.current + step(d) * 0.45)
    const c = controls.current
    if (want.current !== null && c) {
      const now = c.getDistance(), next = still ? want.current : damp(now, want.current, 7, Math.min(d, 0.05))
      camera.position.sub(c.target).setLength(next).add(c.target); if (Math.abs(next - want.current) < 0.02) want.current = null; else invalidate()
    }
  })
  return (
    <>
      <NightEnv intensity={0.55} />
      <hemisphereLight args={['#8ea2ff', '#0a0f26', 1.5]} />
      <directionalLight position={[-5, 9, 4]} intensity={2.6} color="#cdd8ff" castShadow={tier !== 'low'} shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0005} />
      <pointLight position={[1, 2.5, 0]} intensity={26} distance={9} color="#7c3aed" />
      <Lands />
      {ROUTES.map((_, i) => <Route key={i} i={i} on={!lit || lit.has(i)} still={still} grow={grow} />)}
      {CITY_IDS.map((c) => <City key={c} id={c} on={cityOn(c)} active={city === c} onPick={(x) => onPick(x === city ? null : x)} />)}
      <Labels refs={labels} />
      <OrbitControls ref={controls} makeDefault enablePan={false} enableDamping={!still} dampingFactor={0.08} minDistance={5} maxDistance={20} minPolarAngle={0.25} maxPolarAngle={1.15} minAzimuthAngle={-0.8} maxAzimuthAngle={0.8} rotateSpeed={0.5} />
    </>
  )
}
