'use client'
import { useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { Tier } from '@/lib/quality'
import { useReducedMotion } from '@/lib/motion'
import { damp, ease, Flow, Halo, Instanced, Model, NightEnv, PAINTS, rng, step, Tracks, type Item } from './kit'

const G = -0.35
const CZ = 2 // crane centre line
/** [second, trolley z, spreader y, carrying] – unload from the train, set down in the yard, take back. */
const WAGON = { z: 13 - CZ, y: 1.31 + 2.59 }, YARD = { z: -4.6 - CZ, y: 2.6 + 2.59 }, TOP = 10.6
const CYCLE: [number, number, number, 0 | 1][] = [
  [0, WAGON.z, TOP, 0], [2.6, WAGON.z, WAGON.y, 1], [5.4, WAGON.z, TOP, 1], [9.4, YARD.z, TOP, 1], [12, YARD.z, YARD.y, 0], [14.2, YARD.z, TOP, 0],
  [15.4, YARD.z, TOP, 0], [17.6, YARD.z, YARD.y, 1], [20.2, YARD.z, TOP, 1], [24.2, WAGON.z, TOP, 1], [27, WAGON.z, WAGON.y, 0], [29.6, WAGON.z, TOP, 0], [31, WAGON.z, TOP, 0],
]

export function WorkingCrane({ still, start = 6.6 }: { still: boolean; start?: number }) {
  const trolley = useRef<THREE.Group>(null), hook = useRef<THREE.Group>(null), rope = useRef<THREE.Group>(null), box = useRef<THREE.Group>(null), time = useRef(start)
  useFrame((_, d) => {
    if (!still) time.current = (time.current + step(d)) % 31
    const t = time.current, i = Math.max(0, CYCLE.findIndex((k) => k[0] > t) - 1), a = CYCLE[i], b = CYCLE[i + 1], e = ease((t - a[0]) / (b[0] - a[0]))
    const z = a[1] + (b[1] - a[1]) * e, y = a[2] + (b[2] - a[2]) * e
    trolley.current!.position.z = z; hook.current!.position.set(0, y, z); rope.current!.position.set(0, y + 0.8, z); rope.current!.scale.y = 15.2 - y - 0.8
    const rest = t >= 12 && t < 17.6 ? YARD : WAGON
    if (a[3]) box.current!.position.set(0, y - 2.59, z); else box.current!.position.set(0, rest.y - 2.59, rest.z)
  })
  return (
    <group position={[0, 0, CZ]}>
      <Model name="gantry" part="gantry" position-y={G} /><group ref={trolley}><Model name="gantry" part="trolley" position-y={G} /></group>
      <group ref={hook}><Model name="gantry" part="spreader" /></group>
      <group ref={rope}>{[[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]].map(([x, z], i) => <mesh key={i} position={[x, 0.5, z]}><cylinderGeometry args={[0.04, 0.04, 1, 5]} /><meshBasicMaterial color="#8d9ce0" /></mesh>)}</group>
      <group ref={box}><Model name="container40" paint="#7c3aed" /></group>
    </group>
  )
}

export default function TerminalScene({ tier, progress }: { tier: Tier; progress: RefObject<number> }) {
  const still = useReducedMotion(), root = useRef<THREE.Group>(null), { pointer, size, camera } = useThree(), low = tier === 'low'
  const items = useMemo(() => {
    const r = rng(41), boxes: Item[] = [{ p: [0, 0, -4.6], color: '#24346f' }], wagons: Item[] = [], load: Item[] = []
    for (let row = 0; row < 3; row++) for (const x of [-26.5, -13.2, 0, 13.2, 26.5]) {
      const z = -4.6 + row * 2.9; if (x === 0 && row === 0) continue
      const h = 1 + Math.floor(r() * 3); for (let k = 0; k < h; k++) boxes.push({ p: [x, k * 2.6, z], color: PAINTS[Math.floor(r() * PAINTS.length)] })
    }
    for (const x of [-29.5, -14.75, 0]) { wagons.push({ p: [x, 0, 13] }); if (x) load.push({ p: [x, 1.31, 13], color: x < -20 ? '#5b2bd0' : '#1d4ed8' }) }
    return { boxes, wagons, load }
  }, [])
  useFrame((_, d) => {
    const cam = camera as THREE.PerspectiveCamera, wide = size.width / size.height
    const dist = wide > 1.7 ? 152 : 152 * Math.min(1.9, 1.7 / wide)
    cam.position.set(dist * 0.56, dist * 0.46, dist * 0.69); cam.lookAt(0, -3.5, -4)
    const g = root.current!, dt = Math.min(d, 0.05)
    g.rotation.y = still ? -0.08 : damp(g.rotation.y, -0.38 + progress.current * 0.62 + pointer.x * 0.1, 3, dt)
    g.rotation.x = still ? 0 : damp(g.rotation.x, pointer.y * -0.035, 3, dt)
  })
  return (
    <>
      <NightEnv intensity={1.05} />
      <hemisphereLight args={['#8fa2ff', '#1a2150', 1.5]} />
      <directionalLight position={[40, 60, 40]} intensity={2.7} color="#c3d2ff" castShadow={!low} shadow-mapSize={[2048, 2048]} shadow-camera-left={-50} shadow-camera-right={50} shadow-camera-top={45} shadow-camera-bottom={-45} shadow-camera-far={170} shadow-bias={-0.0006} shadow-normalBias={0.06} />
      <directionalLight position={[-50, 20, -30]} intensity={3} color="#7c3aed" />
      <pointLight position={[0, 11, 2]} intensity={420} distance={30} color="#ffd9a3" />
      <group ref={root}>
        <RoundedBox args={[82, 2.4, 60]} radius={0.9} smoothness={3} position={[0, G - 1.2, -7]} receiveShadow><meshPhysicalMaterial color="#141d45" metalness={0.5} roughness={0.42} clearcoat={0.6} clearcoatRoughness={0.3} /></RoundedBox>
        <RoundedBox args={[82.6, 0.22, 60.6]} radius={0.1} position={[0, G - 1.9, -7]}><meshStandardMaterial color="#1b2a7a" emissive="#4f46e5" emissiveIntensity={2.6} /></RoundedBox>
        <group><Tracks z={[13, 18.4]} from={-40.8} to={40.8} /></group>
        <Model name="locomotive" position={[18.4, 0, 13]} />
        <Instanced name="wagon" items={items.wagons} /><Instanced name="container40" items={items.load} />
        <group position-y={G}>
          <Instanced name="container-lite" items={items.boxes} />
          <Model name="warehouse" position={[-14, 0, -27]} />
          <Model name="truck" position={[22, 0, -13.4]} rotation-y={Math.PI} /><Model name="container40" paint="#2563eb" position={[23.75, 1.37, -13.4]} rotation-y={Math.PI} />
          <Model name="truck" position={[-12, 0, -13.4]} rotation-y={Math.PI} />
          <Model name="handling" part="forklift" position={[10, 0, -17]} rotation-y={0.6} /><Model name="handling" part="pallet" position={[14, 0, -17.6]} /><Model name="handling" part="pallet" position={[16, 0, -18.4]} />
          {[-1, 1].map((s) => <group key={s} position={[34, 0, -24 + s * 8]}><mesh position={[0, 4, 0]} castShadow><cylinderGeometry args={[3, 3, 8, 32]} /><meshStandardMaterial color="#31418a" metalness={0.75} roughness={0.32} /></mesh><mesh position={[0, 8.5, 0]}><cylinderGeometry args={[0.6, 3, 1, 32]} /><meshStandardMaterial color="#22306b" metalness={0.75} roughness={0.32} /></mesh></group>)}
          {[-34, 0, 34].map((x) => <group key={x} position={[x, 0, 21.4]}><mesh position={[0, 5, 0]}><cylinderGeometry args={[0.08, 0.14, 10, 8]} /><meshStandardMaterial color="#33427f" metalness={0.8} roughness={0.4} /></mesh><mesh position={[0, 10, -0.5]}><boxGeometry args={[0.4, 0.12, 1.4]} /><meshStandardMaterial emissive="#d9e4ff" emissiveIntensity={3} /></mesh><Halo position={[0, 9.9, -0.6]} color="#8fb2ff" size={6} opacity={0.6} /></group>)}
        </group>
        <Flow points={ROAD} color="#3b7bff" radius={0.12} repeat={3} base={0.6} speed={0.1} />
        <Flow points={RAIL} color="#8b5cf6" radius={0.12} repeat={3} base={0.6} speed={0.14} />
        <WorkingCrane still={still} />
      </group>
    </>
  )
}
const ROAD: [number, number, number][] = [[-40, G + 0.12, -11], [-10, G + 0.12, -11], [20, G + 0.12, -11], [40, G + 0.12, -11]]
const RAIL: [number, number, number][] = [[-40, G + 0.12, 15.7], [0, G + 0.12, 15.7], [40, G + 0.12, 15.7]]
