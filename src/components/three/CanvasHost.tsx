'use client'
import { Suspense, useEffect, useRef, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { ACESFilmicToneMapping, PCFShadowMap, setConsoleFunction } from 'three'
import { DPR, isForced, type Tier } from '@/lib/quality'

// React Three Fiber still creates THREE.Clock; keep that one library notice out of the console.
setConsoleFunction((type, message, ...rest) => { if (!String(message).includes('THREE.Clock')) console[type](message, ...rest) })

/** Reports the first real frame, after all models inside the same Suspense are ready. */
function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  const invalidate = useThree((s) => s.invalidate)
  useFrame(() => { if (frames.current < 4) { frames.current++; invalidate(); if (frames.current === 3) onReady() } })
  useEffect(() => { invalidate() }, [invalidate])
  return null
}

type Props = { tier: Tier; fov: number; position: [number, number, number]; shadows?: boolean; touch?: string; still: boolean; inView: boolean; onFail: () => void; onReady: () => void; onSlow: () => void; children: ReactNode }

export default function CanvasHost({ tier, fov, position, shadows, touch, still, inView, onFail, onReady, onSlow, children }: Props) {
  return (
    <Canvas
      shadows={shadows && tier !== 'low' ? { type: PCFShadowMap } : false}
      dpr={DPR[tier]}
      camera={{ fov, position, near: 0.5, far: 900 }}
      frameloop={still ? 'demand' : inView ? 'always' : 'never'}
      gl={{ antialias: tier !== 'low', alpha: true, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
      style={{ touchAction: touch ?? 'auto' }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onFail)}
    >
      {!isForced() && !still && <PerformanceMonitor flipflops={2} onDecline={onSlow} />}
      <Suspense fallback={null}>{children}<Ready onReady={onReady} /></Suspense>
    </Canvas>
  )
}
