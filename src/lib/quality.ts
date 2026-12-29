'use client'
import { useSyncExternalStore } from 'react'

export type Tier = 'none' | 'low' | 'mid' | 'high'
let cached: Tier | null = null

/** Picks a graphics level once per visit. `?gfx=none|low|mid|high` overrides it for checks. */
function detect(): Tier {
  const forced = new URLSearchParams(location.search).get('gfx')
  if (forced && ['none', 'low', 'mid', 'high'].includes(forced)) return forced as Tier
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }
  if (nav.connection?.saveData || /(^|-)2g/.test(nav.connection?.effectiveType ?? '')) return 'none'

  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2')
  if (!gl) return 'none'
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const gpu = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 'none' // the CPU would draw every pixel

  const cores = navigator.hardwareConcurrency || 4
  const memory = nav.deviceMemory ?? 8
  const touch = matchMedia('(pointer: coarse)').matches
  if (memory <= 2 || cores <= 2) return 'low'
  if (touch) return memory <= 4 || cores <= 4 ? 'low' : 'mid'
  if (/Intel.*(HD|UHD)|Mali-[4T]|Adreno.*[345]\d\d/i.test(gpu) || memory <= 4 || cores <= 4) return 'mid'
  return 'high'
}

export const useTier = () => useSyncExternalStore<Tier | null>(() => () => {}, () => (cached ??= detect()), () => null)
export const isForced = () => new URLSearchParams(location.search).has('gfx')
export const DPR: Record<Tier, [number, number]> = { none: [1, 1], low: [0.75, 1], mid: [1, 1.5], high: [1, 1.75] }
