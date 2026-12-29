'use client'
import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { DPR, useTier, type Tier } from '@/lib/quality'
import { useReducedMotion } from '@/lib/motion'
import { damp, Flow, Halo, Instanced, Model, step, Tracks, Train, useNightEnv } from './kit'
import { miniStore, type MiniKind, type Slot } from './miniStore'
import { Guard } from './SceneShell'

const W = 980, H = 620
const G = -0.35
type View = { pos: [number, number, number]; at: [number, number, number]; fov: number; turn: number; swing: number; fit?: number }
const VIEWS: Record<MiniKind, View> = {
  rail: { pos: [36, 9.5, 27], at: [-4, 1, 0], fov: 23.5, turn: 0, swing: 0.22, fit: 2.05 },
  road: { pos: [21, 6.5, 24], at: [0, 1.9, 0], fov: 18.5, turn: 0, swing: 0.45, fit: 1.75 },
  air: { pos: [74, 10, 92], at: [-2, 1.5, 0], fov: 21.5, turn: 0, swing: 0.4 },
  multi: { pos: [52, 34, 62], at: [0, 4.4, 0], fov: 38.5, turn: -0.12, swing: 0.3 },
  forwarding: { pos: [20, 9, 27], at: [0.2, 2.3, -0.6], fov: 22, turn: -0.1, swing: 0.3 },
  experience: { pos: [0, 0.5, 6.6], at: [0, 0, 0], fov: 27, turn: -0.4, swing: 0.7 }, individual: { pos: [0, 0.4, 6.6], at: [0, 0, 0], fov: 23, turn: -0.5, swing: 0.7 },
  network: { pos: [0, 0.4, 6.6], at: [0, 0, 0], fov: 27, turn: -0.4, swing: 0.9 }, route: { pos: [0, 2.2, 6.4], at: [0, 0, 0], fov: 23, turn: -0.45, swing: 0.7 },
  support: { pos: [0, 1.6, 6.4], at: [0, 0, 0], fov: 21, turn: -0.5, swing: 0.8 }, legal: { pos: [0, 0.8, 6.6], at: [0, -0.05, 0], fov: 27, turn: -0.4, swing: 0.7 },
}
const SERVICES = ['rail', 'road', 'air', 'multi', 'forwarding']

function Content({ kind }: { kind: MiniKind }) {
  switch (kind) {
    case 'rail': return <><group position-x={6}><Train wagons={3} /><Halo position={[10.6, 1.38, 1.12]} color="#ffe3b4" size={2} /><Halo position={[10.6, 1.38, -1.12]} color="#ffe3b4" size={2} /><Halo position={[8.4, 4.42, 0]} color="#fff0d4" size={2.6} /></group><Tracks z={[0]} from={-60} to={26} /><Flow points={[[-60, G + 0.1, 2.3], [-20, G + 0.1, 2.3], [26, G + 0.1, 2.3]]} color="#3b7bff" radius={0.06} base={0.6} /></>
    case 'road': return <group position-x={-0.2}><Model name="truck" /><Model name="container40" paint="#6d28d9" position={[-1.75, 1.37, 0]} /><Halo position={[8.8, 1.17, 0.95]} color="#ffe6bd" size={1.7} /><Halo position={[8.8, 1.17, -0.95]} color="#ffe6bd" size={1.7} /></group>
    case 'air': return <group rotation={[0.1, 0.1, 0.13]}><Model name="aircraft" /><Halo position={[-12, 1.75, 30.8]} color="#6ea0ff" size={4} /></group>
    case 'multi': return (
      <group position-y={-3}>
        <Model name="gantry" part="gantry" position={[-6, G, 0]} /><Model name="gantry" part="trolley" position={[-6, G, -3]} /><Model name="gantry" part="spreader" position={[-6, 9.2, -3]} /><Model name="container40" paint="#7c3aed" position={[-6, 6.6, -3]} />
        <group position={[15, 0, 7]}><Train wagons={2} /></group><Tracks z={[7]} from={-29} to={28} />
        <Instanced name="container-lite" items={[[-19, 0, '#2563eb'], [-19, 1, '#4c2fb8'], [-5.6, 0, '#1d3fae'], [8, 0, '#8d7be0'], [8, 1, '#24346f'], [-19, 2, '#24346f']].map(([x, k, color]) => ({ p: [x as number, G + (k as number) * 2.6, -5], color: color as string }))} />
        <group position={[6, G, 16]}><Model name="truck" /><Model name="container40" paint="#2563eb" position={[-1.75, 1.37, 0]} /></group>
        <group position={[-8, 26, -22]} rotation={[0.08, 0.1, 0.16]} scale={0.62}><Model name="aircraft" /></group>
        <mesh position={[-0.5, G - 0.9, 4]} receiveShadow><boxGeometry args={[60, 1.6, 34]} /><meshStandardMaterial color="#141d45" metalness={0.5} roughness={0.45} /></mesh>
        <mesh position={[-0.5, G - 1.3, 4]}><boxGeometry args={[60.4, 0.2, 34.4]} /><meshStandardMaterial emissive="#4f46e5" emissiveIntensity={2.4} /></mesh>
      </group>
    )
    case 'forwarding': return (
      <group position={[-0.5, 0, 0]}>
        <Model name="handling" part="racking" position={[-6.4, 0, -3.4]} /><Model name="handling" part="racking" position={[-0.4, 0, -3.4]} />
        <Model name="container20" paint="#2563eb" position={[6.4, 0, -2.6]} rotation-y={-0.12} /><Model name="container20" paint="#7c3aed" position={[6.6, 2.6, -2.7]} rotation-y={-0.05} />
        <group position={[-1.4, 0, 1.6]} rotation-y={-0.25}><Model name="handling" part="forklift" /><Model name="handling" part="pallet" position={[1.75, 0.14, 0]} /></group>
        <Model name="handling" part="pallet" position={[4.2, 0, 2.4]} rotation-y={0.3} /><Model name="handling" part="pallet" position={[5.8, 0, 2.0]} rotation-y={-0.1} /><Model name="handling" part="pallet" position={[-5.2, 0, 1.9]} rotation-y={0.15} />
      </group>
    )
    default: return <Model name="icons" part={kind} shadow={false} />
  }
}

function Drawer({ slot, tier }: { slot: Slot; tier: Tier }) {
  const { gl } = useThree(), env = useNightEnv(), still = useReducedMotion(), v = VIEWS[slot.kind], big = SERVICES.includes(slot.kind)
  const scene = useMemo(() => { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = big ? 1.2 : 1.05; return s }, [big, env])
  const cam = useMemo(() => new THREE.PerspectiveCamera(v.fov, 1, 0.5, 600), [v.fov])
  const root = useRef<THREE.Group>(null), st = useRef({ y: v.turn, x: 0, z: 1, t: 0, idle: 0 })
  useFrame((_, d) => {
    if (!slot.visible) return
    const c = slot.canvas, dpr = gl.getPixelRatio(), cw = c.clientWidth, ch = c.clientHeight
    if (!cw || !ch) return
    // Icons and weaker devices redraw only while something changes.
    const settled = slot.drawn > 4 && !slot.hover && st.current.idle > 40 && (still || !big || tier === 'low')
    if (settled) return
    const k = Math.min(1, W / cw, H / ch), w = Math.floor(cw * k * dpr), h = Math.floor(ch * k * dpr), dt = Math.min(d, 0.05), s = st.current
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; slot.drawn = 0 }
    s.t += step(d); s.idle = slot.hover ? 0 : s.idle + 1
    const idle = still || !big ? 0 : Math.sin(s.t * 0.35) * v.swing * 0.22
    s.y = still ? v.turn : damp(s.y, v.turn + idle + slot.px * v.swing, 4, dt); s.x = still ? 0 : damp(s.x, slot.py * 0.1, 4, dt); s.z = still ? 1 : damp(s.z, slot.hover ? 0.93 : 1, 4, dt)
    root.current!.rotation.set(s.x, s.y, 0)
    const a = cw / ch, fit = Math.max(1, (v.fit ?? (big ? 1.6 : 1)) / a) * s.z
    cam.aspect = a; cam.position.set(...v.pos).sub(tmp.set(...v.at)).multiplyScalar(fit).add(tmp); cam.lookAt(tmp); cam.updateProjectionMatrix()
    gl.setRenderTarget(null); gl.setViewport(0, 0, w / dpr, h / dpr); gl.setScissor(0, 0, w / dpr, h / dpr); gl.setScissorTest(true); gl.setClearColor(0, 0); gl.clear()
    gl.render(scene, cam)
    const ctx = c.getContext('2d')!; ctx.clearRect(0, 0, w, h); ctx.drawImage(gl.domElement, 0, gl.domElement.height - h, w, h, 0, 0, w, h)
    if (++slot.drawn === 3) slot.onFirst()
  }, 1)
  return createPortal(
    <>
      <hemisphereLight args={['#a9b7ff', '#242c63', big ? 2 : 1.8]} />
      <directionalLight position={big ? [30, 45, 30] : [3, 5, 5]} intensity={2.9} color="#dfe7ff" castShadow={big && tier !== 'low'} shadow-mapSize={[1024, 1024]} shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-far={150} shadow-bias={-0.001} shadow-normalBias={0.06} />
      <directionalLight position={big ? [-40, 12, -25] : [-5, 2, -3]} intensity={3.4} color="#8b5cf6" />
      <directionalLight position={big ? [10, 4, 40] : [2, -2, 5]} intensity={0.8} color="#3b82f6" />
      <group ref={root}><Content kind={slot.kind} /></group>
    </>, scene)
}
const tmp = new THREE.Vector3()

const EMPTY: Slot[] = []
export default function MiniRenderer() {
  const slots = useSyncExternalStore(miniStore.subscribe, miniStore.get, () => EMPTY), tier = useTier()
  const [active, setActive] = useState(false)
  useEffect(() => { const id = setInterval(() => setActive(miniStore.get().some((s) => s.visible)), 200); return () => clearInterval(id) }, [])
  if (!tier || tier === 'none') return null
  return (
    <div aria-hidden style={{ position: 'fixed', left: 0, top: 0, width: W, height: H, visibility: 'hidden', pointerEvents: 'none', zIndex: -1 }}>
      <Guard>
        <Canvas frameloop={active ? 'always' : 'never'} dpr={DPR[tier]} shadows={tier !== 'low' ? { type: THREE.PCFShadowMap } : false} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}>
          {slots.map((s, i) => <Suspense key={s.kind + i} fallback={null}><Drawer slot={s} tier={tier} /></Suspense>)}
        </Canvas>
      </Guard>
    </div>
  )
}
