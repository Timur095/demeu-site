export type MiniKind = 'rail' | 'road' | 'air' | 'multi' | 'forwarding' | 'experience' | 'individual' | 'network' | 'route' | 'support' | 'legal'
export type Slot = { kind: MiniKind; canvas: HTMLCanvasElement; hover: boolean; px: number; py: number; visible: boolean; drawn: number; onFirst: () => void }

/** Cards register a plain 2D canvas here; one WebGL context draws for all of them. */
let slots: Slot[] = []
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
export const miniStore = {
  add(s: Slot) { slots = [...slots, s]; emit(); return () => { slots = slots.filter((x) => x !== s); emit() } },
  subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f) } },
  get: () => slots,
}
