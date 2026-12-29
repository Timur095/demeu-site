'use client'
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame, useThree, type ThreeElements } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { asset } from '@/lib/asset'
import { motion } from '@/lib/motion'


export const COLORS = { night: '#080D20', deep: '#172554', blue: '#2563EB', violet: '#7C3AED', lilac: '#A78BFA', ice: '#F1F5F9' }
/** Seconds to advance: zero while the visitor has paused motion. */
export const step = (delta: number) => (motion.playing ? Math.min(delta, 0.05) : 0)
export const ease = (t: number) => { const x = THREE.MathUtils.clamp(t, 0, 1); return x * x * (3 - 2 * x) }
export const damp = THREE.MathUtils.damp

export type ModelName = 'locomotive' | 'wagon' | 'container40' | 'container20' | 'container-lite' | 'gantry' | 'truck' | 'aircraft' | 'warehouse' | 'handling' | 'icons'

const tinted = new Map<string, THREE.MeshPhysicalMaterial>()
function tint(base: THREE.Material, color: string) {
  const key = base.uuid + color
  if (!tinted.has(key)) { const m = (base as THREE.MeshPhysicalMaterial).clone(); m.color.set(color); tinted.set(key, m) }
  return tinted.get(key)!
}

/** Meshes of one part, in the part's own space. Quantized files keep scale on the node. */
export function useParts(name: ModelName, part?: string) {
  const { scene } = useGLTF(asset(`/models/${name}.glb`), false, true)
  return useMemo(() => {
    scene.updateMatrixWorld(true)
    const root = part ? scene.getObjectByName(part) : scene
    const out: { geometry: THREE.BufferGeometry; material: THREE.Material; matrix: THREE.Matrix4 }[] = []
    root?.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) out.push({ geometry: m.geometry, material: m.material as THREE.Material, matrix: m.matrixWorld.clone() }) })
    return out
  }, [scene, part])
}

type ModelProps = ThreeElements['group'] & { name: ModelName; part?: string; paint?: string; shadow?: boolean }
export function Model({ name, part, paint, shadow = true, children, ...rest }: Omit<ModelProps, 'name'> & { name: ModelName }) {
  const parts = useParts(name, part)
  return (
    <group {...rest}>
      {parts.map((p, i) => (
        <mesh key={i} geometry={p.geometry} matrixAutoUpdate={false} matrix={p.matrix} castShadow={shadow} receiveShadow={shadow}
          material={paint && p.material.name === 'paint' ? tint(p.material, paint) : p.material} />
      ))}
      {children}
    </group>
  )
}

export type Item = { p: [number, number, number]; r?: number; color?: string; s?: number }
/** Many copies of a model for the price of a few draw calls. */
export function Instanced({ name, part, items, shadow = true }: { name: ModelName; part?: string; items: Item[]; shadow?: boolean }) {
  const parts = useParts(name, part)
  return <>{parts.map((p, i) => <InstancedPart key={i} {...p} items={items} shadow={shadow} />)}</>
}
function InstancedPart({ geometry, material, matrix, items, shadow }: { geometry: THREE.BufferGeometry; material: THREE.Material; matrix: THREE.Matrix4; items: Item[]; shadow: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current!, m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color()
    items.forEach((it, i) => {
      m.compose(new THREE.Vector3(...it.p), q.setFromAxisAngle(up, it.r ?? 0), new THREE.Vector3().setScalar(it.s ?? 1)).multiply(matrix)
      mesh.setMatrixAt(i, m)
      if (material.name === 'paint') mesh.setColorAt(i, c.set(it.color ?? '#ffffff'))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [items, matrix, material])
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow={shadow} receiveShadow={shadow} />
}

/** Studio of blue and violet light panels, baked once into a reflection map. No HDR download. */
const envCache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>()
export function useNightEnv() {
  const gl = useThree((s) => s.gl)
  return useMemo(() => {
    const hit = envCache.get(gl)
    if (hit) return hit
    const s = new THREE.Scene(); s.background = new THREE.Color('#0a1130')
    const panel = (color: string, power: number, size: [number, number], at: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
      m.position.set(...at); m.lookAt(0, 0, 0); s.add(m)
    }
    panel('#dbe6ff', 5, [12, 3], [0, 10, 4]); panel('#3b6dff', 7, [4, 12], [11, 3, 4]); panel('#7c3aed', 8, [5, 12], [-11, 3, 2])
    panel('#a78bfa', 3, [14, 2], [0, 4, -12]); panel('#2563eb', 3, [16, 2], [0, 1.5, 12]); panel('#1b2a66', 1.2, [30, 30], [0, -10, 0])
    const pm = new THREE.PMREMGenerator(gl); const tex = pm.fromScene(s, 0.03).texture; pm.dispose()
    envCache.set(gl, tex); return tex
  }, [gl])
}
export function NightEnv({ intensity = 1 }: { intensity?: number }) {
  const env = useNightEnv()
  const scene = useThree((s) => s.scene)
  useLayoutEffect(() => { scene.environment = env; scene.environmentIntensity = intensity }, [scene, env, intensity])
  return null
}

/** Glowing route: a tube whose brightness travels along its length. */
export function flowMaterial(color: string, { speed = 0.12, repeat = 3, base = 0.35, gain = 2.2 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(color) }, uS: { value: speed }, uR: { value: repeat }, uB: { value: base }, uG: { value: gain }, uA: { value: 1 }, uGrow: { value: 1 } },
    vertexShader: 'varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 p=modelViewMatrix*vec4(position,1.); vD=-p.z; gl_Position=projectionMatrix*p; }',
    fragmentShader: `varying vec2 vUv; varying float vD; uniform float uT,uS,uR,uB,uG,uA,uGrow; uniform vec3 uC;
      void main(){ float f=fract(vUv.x*uR-uT*uS); float p=smoothstep(.55,1.,f)*smoothstep(1.,.985,f);
      float a=(uB+p*uG)*uA*step(vUv.x,uGrow)*exp(-vD*.004); gl_FragColor=vec4(uC*a+vec3(p*p*.35*uA),a); }`,
  })
}
export function Flow({ points, color, radius = 0.05, ...opt }: { points: [number, number, number][]; color: string; radius?: number; speed?: number; repeat?: number; base?: number; gain?: number }) {
  const mat = useMemo(() => flowMaterial(color, opt), [color]) // eslint-disable-line react-hooks/exhaustive-deps
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), Math.max(24, points.length * 24), radius, 6), [points, radius])
  useFrame((_, d) => { mat.uniforms.uT.value += step(d) })
  return <mesh geometry={geo} material={mat} />
}

/** Soft halo around a lamp. Works without post-processing. */
let halo: THREE.Texture | null = null
function haloTexture() {
  if (halo) return halo
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,255,255,.5)'); r.addColorStop(0.4, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  return (halo = new THREE.CanvasTexture(c))
}
export function Halo({ position, color, size = 2, opacity = 0.8 }: { position: [number, number, number]; color: string; size?: number; opacity?: number }) {
  return <sprite position={position} scale={size}><spriteMaterial map={haloTexture()} color={color} opacity={opacity} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} /></sprite>
}

/** Track bed. Rail heads sit at y = 0. */
export function Tracks({ z, from, to, sleepers = true }: { z: number[]; from: number; to: number; sleepers?: boolean }) {
  const len = to - from, mid = (from + to) / 2
  const ref = useRef<THREE.InstancedMesh>(null)
  const count = sleepers ? Math.floor(len / 0.62) * z.length : 0
  useLayoutEffect(() => {
    if (!ref.current) return
    const m = new THREE.Matrix4(), n = count / z.length
    z.forEach((zz, t) => { for (let i = 0; i < n; i++) ref.current!.setMatrixAt(t * n + i, m.makeTranslation(from + i * 0.62, -0.2, zz)) })
    ref.current.instanceMatrix.needsUpdate = true; ref.current.computeBoundingSphere()
  }, [count, from, z])
  return (
    <group>
      {z.map((zz) => (
        <group key={zz} position={[mid, 0, zz]}>
          <mesh position={[0, -0.29, 0]} receiveShadow><boxGeometry args={[len, 0.12, 3.3]} /><meshStandardMaterial color="#10162e" roughness={0.95} /></mesh>
          {[-0.76, 0.76].map((r) => <mesh key={r} position={[0, -0.075, r]} receiveShadow><boxGeometry args={[len, 0.15, 0.075]} /><meshStandardMaterial color="#a9b4d6" metalness={1} roughness={0.22} /></mesh>)}
        </group>
      ))}
      {count > 0 && <instancedMesh ref={ref} args={[undefined, undefined, count]} receiveShadow><boxGeometry args={[0.24, 0.1, 2.6]} /><meshStandardMaterial color="#2a3354" roughness={0.9} /></instancedMesh>}
    </group>
  )
}

export const PAINTS = ['#1d3fae', '#2563eb', '#4c2fb8', '#7c3aed', '#24346f', '#8d7be0', '#31518f']
/** Small deterministic generator so the terminal looks the same on every visit. */
export function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646 }

/** Locomotive with loaded flat wagons. x = 0 is the middle of the locomotive. */
export function Train({ wagons = 5, children }: { wagons?: number; children?: ReactNode }) {
  const sets = useMemo(() => {
    const flat: Item[] = [], big: Item[] = [], small: Item[] = []
    const paint = ['#1d4ed8', '#6d28d9', '#dfe5f5', '#1d4ed8', '#7c3aed', '#24346f', '#2563eb', '#6d28d9', '#1d4ed8']
    for (let i = 0; i < wagons; i++) {
      const x = -18.4 - i * 14.75; flat.push({ p: [x, 0, 0] })
      if (i % 3 === 2) { small.push({ p: [x - 3.08, 1.31, 0], color: paint[(i * 2) % 9] === '#dfe5f5' ? '#2563eb' : paint[(i * 2) % 9] }, { p: [x + 3.08, 1.31, 0], color: '#6d28d9' }) }
      else big.push({ p: [x, 1.31, 0], color: i % 2 ? '#5b2bd0' : '#1d4ed8' })
    }
    return { flat, big, small }
  }, [wagons])
  return (
    <group>
      <Model name="locomotive" />
      <Instanced name="wagon" items={sets.flat} />
      <Instanced name="container40" items={sets.big} />
      {sets.small.length > 0 && <Instanced name="container20" items={sets.small} />}
      {children}
    </group>
  )
}
