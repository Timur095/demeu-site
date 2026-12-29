'use client'
import { useSyncExternalStore } from 'react'

/** Page-wide animation state: the pause button and the system "reduce motion" setting. */
let paused = false
const subs = new Set<() => void>()
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }

export const motion = {
  get playing() { return !paused },
  toggle() { paused = !paused; subs.forEach((f) => f()) },
}
export const usePlaying = () => useSyncExternalStore(subscribe, () => !paused, () => true)

const query = '(prefers-reduced-motion: reduce)'
const subscribeReduced = (f: () => void) => { const m = matchMedia(query); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }
export const useReducedMotion = () => useSyncExternalStore(subscribeReduced, () => matchMedia(query).matches, () => false)
