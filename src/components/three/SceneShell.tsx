'use client'
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { asset } from '@/lib/asset'
import { useTier, type Tier } from '@/lib/quality'
import { useReducedMotion } from '@/lib/motion'

/** The 3D engine is a separate download: the page itself never waits for it. */
const CanvasHost = lazy(() => import('./CanvasHost'))

export class Guard extends Component<{ children: ReactNode; onFail?: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail?.() }
  render() { return this.state.failed ? null : this.props.children }
}

const lower: Record<Tier, Tier> = { high: 'mid', mid: 'low', low: 'low', none: 'none' }

export function useNear<T extends Element>(margin: string) {
  const ref = useRef<T>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: margin })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [margin])
  return [ref, near] as const
}

type Props = {
  poster: string
  posterTall?: string
  label: string
  className?: string
  children: (tier: Tier) => ReactNode
  fov?: number
  position?: [number, number, number]
  shadows?: boolean
  /** hero: start right after the page itself has loaded */
  eager?: boolean
  touch?: 'pan-y' | 'auto'
  overlay?: ReactNode
}

/**
 * Hosts one WebGL scene. Shows a still picture first, mounts the scene when it is close to the
 * viewport, stops drawing off screen and falls back to the picture if WebGL is missing or fails.
 */
export function SceneShell({ poster, posterTall, label, className = '', children, fov = 35, position = [0, 5, 20], shadows, eager, touch, overlay }: Props) {
  const detected = useTier()
  const reduced = useReducedMotion()
  const [tier, setTier] = useState<Tier | null>(null)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [near, isNear] = useNear<HTMLDivElement>('60% 0px')
  const [view, inView] = useNear<HTMLDivElement>('0px')
  const active = tier ?? detected

  useEffect(() => {
    if (mounted || !isNear || !detected || detected === 'none') return
    if (!eager) { setMounted(true); return }
    const start = () => ('requestIdleCallback' in window ? requestIdleCallback(() => setMounted(true), { timeout: 900 }) : setTimeout(() => setMounted(true), 200))
    if (document.readyState === 'complete') start()
    else { addEventListener('load', start, { once: true }); return () => removeEventListener('load', start) }
  }, [detected, eager, isNear, mounted])

  const live = mounted && !failed && active && active !== 'none'
  return (
    <div ref={near} className={`absolute inset-0 ${className}`} role="img" aria-label={label} data-scene={ready && !failed ? 'live' : 'poster'}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <picture>{posterTall && <source media="(max-aspect-ratio: 1/1)" srcSet={asset(posterTall)} />}<img src={asset(poster)} alt="" fetchPriority={eager ? 'high' : 'auto'} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${ready && !failed ? 'opacity-0' : 'opacity-100'}`} /></picture>
      <div ref={view} className={`absolute inset-0 transition-opacity duration-1000 ${ready && !failed ? 'opacity-100' : 'opacity-0'}`}>
        {live && (
          <Guard onFail={() => setFailed(true)}>
            <Suspense fallback={null}>
              <CanvasHost tier={active} fov={fov} position={position} shadows={shadows} touch={touch} still={reduced} inView={inView}
                onFail={() => setFailed(true)} onReady={() => setReady(true)} onSlow={() => setTier((t) => lower[t ?? detected!])}>
                {children(active)}
              </CanvasHost>
            </Suspense>
          </Guard>
        )}
      </div>
      {ready && !failed && overlay}
    </div>
  )
}
