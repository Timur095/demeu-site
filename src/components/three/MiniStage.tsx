'use client'
import { useEffect, useRef, useState } from 'react'
import { asset } from '@/lib/asset'
import { useTier } from '@/lib/quality'
import { miniStore, type MiniKind, type Slot } from './miniStore'

/** A card-sized 3D model. The still picture stays until the live one is drawn. */
export function MiniStage({ kind, className = '', host }: { kind: MiniKind; className?: string; host: React.RefObject<HTMLElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null), [live, setLive] = useState(false), tier = useTier()
  useEffect(() => {
    const el = canvas.current, card = host.current
    if (!el || !card || !tier || tier === 'none') return
    const slot: Slot = { kind, canvas: el, hover: false, px: 0, py: 0, visible: false, drawn: 0, onFirst: () => setLive(true) }
    const io = new IntersectionObserver(([e]) => { slot.visible = e.isIntersecting }, { rootMargin: '80px' }); io.observe(el)
    const move = (e: PointerEvent) => { const r = card.getBoundingClientRect(); slot.px = ((e.clientX - r.left) / r.width) * 2 - 1; slot.py = ((e.clientY - r.top) / r.height) * 2 - 1; slot.hover = true }
    const leave = () => { slot.hover = false; slot.px = slot.py = 0 }
    const focus = () => { slot.hover = true; slot.px = 0.5 }
    card.addEventListener('pointermove', move); card.addEventListener('pointerleave', leave); card.addEventListener('focusin', focus); card.addEventListener('focusout', leave)
    const remove = miniStore.add(slot)
    return () => { remove(); io.disconnect(); card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); card.removeEventListener('focusin', focus); card.removeEventListener('focusout', leave) }
  }, [host, kind, tier])
  return (
    <div className={`pointer-events-none ${className}`} aria-hidden data-mini={kind} data-live={live}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(`/posters/${kind}.webp`)} alt="" loading="lazy" decoding="async" className={`absolute inset-0 size-full object-contain transition-opacity duration-500 ${live ? 'opacity-0' : ''}`} />
      <canvas ref={canvas} className={`absolute inset-0 size-full transition-opacity duration-500 ${live ? '' : 'opacity-0'}`} />
    </div>
  )
}
