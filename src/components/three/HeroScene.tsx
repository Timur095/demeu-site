'use client'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MeshReflectorMaterial } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import type { Tier } from '@/lib/quality'
import { useReducedMotion } from '@/lib/motion'
import { damp, ease, Flow, Halo, Instanced, Model, NightEnv, PAINTS, rng, step, Tracks, Train, type Item } from './kit'

const GROUND = -0.35

function Sky() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      void main(){ float y=max(vP.y,0.); vec3 top=vec3(.0024,.004,.0144), mid=vec3(.0065,.012,.055), glow=vec3(.03,.055,.26), vio=vec3(.10,.03,.26);
      vec3 c=mix(mid,top,smoothstep(0.,.55,y)); float side=smoothstep(-.35,.75,vP.z); float az=smoothstep(.1,-1.,vP.x);
      c+=mix(vio,glow,side)*exp(-y*7.5)*(.35+.65*az);
      vec2 q=vec2(atan(vP.z,vP.x)*110.,vP.y*130.), g=floor(q); float s=step(.982,h(g))*smoothstep(.16,.02,length(fract(q)-.5))*smoothstep(.1,.45,y); c+=s*vec3(.55,.62,.95)*h(g+3.);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }), [])
  return <mesh material={mat} frustumCulled={false}><sphereGeometry args={[620, 48, 24]} /></mesh>
}

/** City and industrial blocks on the horizon with lit windows. */
function Skyline({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d')!, r = rng(11)
    g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128)
    for (let y = 4; y < 124; y += 6) for (let x = 4; x < 60; x += 6) { const v = r(); if (v > 0.56) { g.fillStyle = v > 0.9 ? '#ffe6bd' : v > 0.76 ? '#a9bbff' : '#4a4fb8'; g.globalAlpha = 0.25 + r() * 0.75; g.fillRect(x, y, 3, 3) } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
  }, [])
  useLayoutEffect(() => {
    const r = rng(7), m = new THREE.Matrix4(), q = new THREE.Quaternion()
    for (let i = 0; i < count; i++) {
      const left = i % 5 < 3, x = -170 - r() * 170, z = left ? 26 + r() * 190 : -70 - r() * 170, tall = Math.pow(r(), 2.4), h = 12 + tall * 62, w = 9 + r() * 13
      m.compose(new THREE.Vector3(x, h / 2 - 1, z), q, new THREE.Vector3(w, h, 9 + r() * 12)); ref.current!.setMatrixAt(i, m)
    }
    ref.current!.instanceMatrix.needsUpdate = true; ref.current!.computeBoundingSphere()
  }, [count])
  return <instancedMesh ref={ref} args={[undefined, undefined, count]}><boxGeometry /><meshStandardMaterial color="#0b1230" roughness={0.8} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.95} /></instancedMesh>
}

function Mast({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 11, 0]}><cylinderGeometry args={[0.12, 0.26, 22, 8]} /><meshStandardMaterial color="#26315c" metalness={0.8} roughness={0.4} /></mesh>
      <mesh position={[0.3, 22, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.3, 0.7, 3.4]} /><meshStandardMaterial color="#10162e" emissive="#cfe0ff" emissiveIntensity={3.2} /></mesh>
      <Halo position={[0.8, 21.8, 0]} color="#8fb2ff" size={13} opacity={0.5} />
    </group>
  )
}

function Beam({ z }: { z: number }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; varying vec3 vN,vV; void main(){ vUv=uv; vec4 p=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-p.xyz; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec2 vUv; varying vec3 vN,vV; void main(){ float e=pow(abs(dot(normalize(vN),normalize(vV))),1.6); gl_FragColor=vec4(vec3(1.,.9,.72)*pow(vUv.y,2.2)*e*.075,1.); }',
  }), [])
  return <mesh position={[24, 1.0, z]} rotation={[0, 0, Math.PI / 2 - 0.03]} material={mat}><cylinderGeometry args={[0.12, 3.2, 27, 28, 1, true]} /></mesh>
}

function Yard({ tier }: { tier: Tier }) {
  const { stacks, parked, parkedBoxes } = useMemo(() => {
    const r = rng(23), stacks: Item[] = [], n = tier === 'low' ? 6 : 10
    for (let row = 0; row < (tier === 'low' ? 2 : 4); row++) for (let i = 0; i < n; i++) {
      const h = Math.max(1, Math.round(1 + r() * 3 + (row > 1 ? 0.6 : -0.4))); if (r() < 0.08) continue
      for (let k = 0; k < Math.min(h, 4); k++) stacks.push({ p: [22 - i * 13.1, GROUND + k * 2.6, -12.2 - row * 2.75], color: PAINTS[Math.floor(r() * PAINTS.length)] })
    }
    const parked: Item[] = [], parkedBoxes: Item[] = []
    for (let i = 0; i < 7; i++) { const x = 8 - i * 14.75; parked.push({ p: [x, 0, -5.4] }); if (i !== 1 && i !== 4) parkedBoxes.push({ p: [x, 1.31, -5.4], color: PAINTS[(i * 3 + 1) % PAINTS.length] }) }
    return { stacks, parked, parkedBoxes }
  }, [tier])
  return (
    <>
      <Instanced name="container-lite" items={stacks} />
      <Instanced name="wagon" items={parked} shadow={false} />
      <Instanced name="container-lite" items={parkedBoxes} />
      <Model name="warehouse" position={[-62, GROUND, -44]} shadow={false} />
      <Model name="warehouse" position={[-8, GROUND, -46]} shadow={false} />
    </>
  )
}

/** Gantry crane that carries a container back and forth across the yard. */
function Crane({ x, phase, paint, live = true }: { x: number; phase: number; paint: string; live?: boolean }) {
  const trolley = useRef<THREE.Group>(null), hook = useRef<THREE.Group>(null), rope = useRef<THREE.Group>(null), t = useRef(phase)
  useFrame((_, d) => {
    if (live) t.current += step(d) * 0.05
    const c = (t.current % 1) * 2, go = c < 1 ? ease(c * 1.25) : 1 - ease((c - 1) * 1.25), z = 7.2 - go * 11, y = 8.6 - Math.sin(Math.min(1, go * 1.4) * Math.PI) * 1.6
    trolley.current!.position.z = z; hook.current!.position.set(0, y, z)
    rope.current!.position.set(0, y + 0.8, z); rope.current!.scale.y = 14.6 - y - 0.8
  })
  return (
    <group position={[x, GROUND, -14]}>
      <Model name="gantry" part="gantry" />
      <group ref={trolley}><Model name="gantry" part="trolley" /></group>
      <group ref={hook}><Model name="gantry" part="spreader" /><Model name="container40" paint={paint} position={[0, -2.59, 0]} /></group>
      <group ref={rope}>{[[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]].map(([a, b], i) => <mesh key={i} position={[a, 0.5, b]}><cylinderGeometry args={[0.025, 0.025, 1, 5]} /><meshBasicMaterial color="#6f82c4" /></mesh>)}</group>
      {[-9, 0, 9].map((z) => <Halo key={z} position={[2.9, 13.4, z]} color="#ffdfae" size={4.5} opacity={0.5} />)}
    </group>
  )
}

function Rig({ progress, still }: { progress: RefObject<number>; still: boolean }) {
  const { camera, size, pointer } = useThree()
  const s = useRef({ p: 0, x: 0, y: 0 })
  const look = useMemo(() => new THREE.Vector3(), [])
  const keys = useMemo(() => {
    const V = (...a: [number, number, number]) => new THREE.Vector3(...a)
    return size.width / size.height > 1.05
      ? { pos: [V(31.5, 2.6, 9.2), V(26, 9, 21), V(4, 31, 45)], at: [V(4, 5.1, 5.9), V(-4, 4.6, -2), V(-24, 1, -8)], fov: 36 }
      : { pos: [V(38, 3.0, 9.4), V(36, 12, 24), V(18, 44, 58)], at: [V(6, 8.6, -1.4), V(-4, 7, -3), V(-14, 6, -8)], fov: 46 }
  }, [size.width, size.height])
  useFrame((_, d) => {
    const cam = camera as THREE.PerspectiveCamera, v = s.current, dt = Math.min(d, 0.05)
    v.p = still ? 0 : damp(v.p, progress.current, 4.5, dt); v.x = still ? 0 : damp(v.x, pointer.x, 2.2, dt); v.y = still ? 0 : damp(v.y, pointer.y, 2.2, dt)
    const seg = v.p < 0.45 ? 0 : 1, t = ease(seg ? (v.p - 0.45) / 0.55 : v.p / 0.45)
    cam.position.lerpVectors(keys.pos[seg], keys.pos[seg + 1], t); look.lerpVectors(keys.at[seg], keys.at[seg + 1], t)
    cam.position.z += v.x * -1.1; cam.position.y += v.y * 0.7; look.z += v.x * -0.7
    if (cam.fov !== keys.fov) { cam.fov = keys.fov; cam.updateProjectionMatrix() }
    cam.lookAt(look)
  })
  return null
}

export default function HeroScene({ tier, progress }: { tier: Tier; progress: RefObject<number> }) {
  const still = useReducedMotion()
  const train = useRef<THREE.Group>(null), truck = useRef<THREE.Group>(null), plane = useRef<THREE.Group>(null), time = useRef(0)
  const high = tier === 'high', low = tier === 'low'
  useFrame((_, d) => {
    time.current += step(d); const t = time.current
    // Train: glides in, then creeps forward; scrolling drives it through the terminal.
    const arrive = still ? 1 : 1 - Math.pow(1 - Math.min(t / 5.5, 1), 3)
    train.current!.position.x = -34 + arrive * 44 + (still ? 0 : Math.sin(t * 0.12) * 1.1 + progress.current * 5)
    truck.current!.position.x = still ? -30 : -150 + ((t * 9 + 95) % 230)
    plane.current!.position.set(-250 + ((t * 5 + 45) % 330), 66 + ((t * 5 + 45) % 330) * 0.12, 30)
  })
  const lanes = useMemo(() => {
    const L: { pts: [number, number, number][]; c: string; r: number; s: number }[] = []
    const add = (z0: number, z1: number, c: string, r = 0.05, s = 0.1) => L.push({ pts: [[60, GROUND + 0.09, z0], [10, GROUND + 0.09, z0], [-60, GROUND + 0.09, z0], [-130, GROUND + 0.09, (z0 + z1) / 2], [-230, GROUND + 0.09, z1]], c, r, s })
    add(2.25, 2.25, '#3b7bff', 0.05, 0.16); add(-2.6, -2.6, '#8b5cf6', 0.05, 0.12); add(7.7, 30, '#8b5cf6', 0.045, 0.1); add(12.5, 62, '#3b7bff', 0.055, 0.14); add(17.6, 110, '#8b5cf6', 0.05, 0.09); add(-8.4, -30, '#3b7bff', 0.05, 0.11)
    return L
  }, [])
  return (
    <>
      <color attach="background" args={['#080D20']} />
      <fogExp2 attach="fog" args={['#0a1233', 0.0062]} />
      <NightEnv intensity={0.62} />
      <Sky /><Skyline count={low ? 60 : 150} />
      <hemisphereLight args={['#4b63d8', '#0a0f26', 0.7]} />
      <directionalLight position={[34, 40, 30]} intensity={2.3} color="#a9bfff" castShadow={!low} shadow-mapSize={high ? [2048, 2048] : [1024, 1024]} shadow-camera-left={-60} shadow-camera-right={50} shadow-camera-top={45} shadow-camera-bottom={-40} shadow-camera-far={150} shadow-bias={-0.0006} shadow-normalBias={0.05} />
      <directionalLight position={[-20, 14, -40]} intensity={2.4} color="#7c3aed" />
      <spotLight position={[34, 9, 13]} angle={0.7} penumbra={1} intensity={420} distance={70} color="#5f8bff" />
      {!low && <pointLight position={[6, 12, -14]} intensity={320} distance={34} color="#ffd9a3" />}
      {!low && <pointLight position={[-28, 7, 4]} intensity={260} distance={36} color="#8b5cf6" />}

      <mesh rotation-x={-Math.PI / 2} position={[-120, GROUND, 0]} receiveShadow>
        <planeGeometry args={[620, 620]} />
        {high
          ? <MeshReflectorMaterial color="#0d1433" metalness={0.45} roughness={0.8} blur={[320, 60]} resolution={768} mixBlur={1.1} mixStrength={9} mixContrast={1} depthScale={0.6} minDepthThreshold={0.2} maxDepthThreshold={1.2} mirror={0.4} />
          : <meshStandardMaterial color="#0d1433" metalness={0.4} roughness={0.6} />}
      </mesh>
      <Tracks z={[0, -5.4, 5.2]} from={-220} to={70} sleepers={!low} />
      {lanes.map((l, i) => <Flow key={i} points={l.pts} color={l.c} radius={l.r} speed={l.s} repeat={4} base={0.55} gain={2.6} />)}

      <group ref={train}>
        <Train wagons={low ? 5 : 8} />
        {[1.12, -1.12].map((z) => <Halo key={z} position={[10.55, 1.38, z]} color="#ffe3b4" size={2.6} />)}
        <Halo position={[8.4, 4.42, 0]} color="#fff0d4" size={3.6} />
        {!low && [1.12, -1.12].map((z) => <Beam key={z} z={z} />)}
        <pointLight position={[14, 1.6, 0]} intensity={34} distance={16} color="#ffe2b0" />
      </group>
      <Yard tier={tier} />
      <Crane x={-9} phase={0.12} paint="#7c3aed" live={!still} />
      {!low && <Crane x={-58} phase={0.6} paint="#2563eb" live={!still} />}
      <group ref={truck} position={[-40, GROUND, 14.6]}>
        <Model name="truck" shadow={false} /><Model name="container40" paint="#1d4ed8" position={[-1.75, 1.37, 0]} shadow={false} />
        {[0.95, -0.95].map((z) => <Halo key={z} position={[8.8, 1.17, z]} color="#ffe6bd" size={3} />)}
      </group>
      <group ref={plane} rotation={[0, 0, 0.12]}><Model name="aircraft" shadow={false} /><Halo position={[-12, 1.8, 30.8]} color="#6ea0ff" size={5} /><Halo position={[-12, 1.8, -30.8]} color="#ff5f7a" size={7} /></group>
      <Mast position={[-34, GROUND, -26.5]} /><Mast position={[14, GROUND, -26.5]} /><Mast position={[-84, GROUND, 8.8]} /><Mast position={[-84, GROUND, -26.5]} />
      <Rig progress={progress} still={still} />
      {high && <EffectComposer multisampling={4}><Bloom mipmapBlur intensity={0.75} luminanceThreshold={0.9} luminanceSmoothing={0.25} radius={0.72} /><Vignette offset={0.25} darkness={0.62} /><ToneMapping mode={ToneMappingMode.ACES_FILMIC} /></EffectComposer>}
    </>
  )
}
