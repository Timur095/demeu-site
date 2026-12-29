'use client'
import { useRef, type PointerEvent } from 'react'
import { useT } from './ctx'
import { Arrow } from './icons'
import { MiniStage } from './three/MiniStage'
import type { MiniKind } from './three/miniStore'

export const spot = (e: PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`) }

function Card({ kind, className, stage }: { kind: 'rail' | 'road' | 'air' | 'multi'; className: string; stage: string }) {
  const { t } = useT(), ref = useRef<HTMLElement>(null), s = t.services.items[kind]
  return (
    <article ref={ref} onPointerMove={spot} className={`card glass flex flex-col ${className}`}>
      <MiniStage kind={kind as MiniKind} host={ref} className={`relative ${stage}`} />
      <div className="relative mt-auto p-6 pt-0 md:p-8 md:pt-0"><h3 className="text-2xl md:text-[1.75rem]">{s.t}</h3><p className="mt-3 max-w-xl text-mist">{s.d}</p></div>
    </article>
  )
}

export function Services() {
  const { t } = useT(), s = t.services, wide = useRef<HTMLElement>(null), f = s.items.forwarding
  return (
    <section id="services" className="relative pt-28 lg:pt-44">
      <div className="shell">
        <div data-rise className="mb-10 flex flex-col gap-5 lg:mb-16 lg:flex-row lg:items-end lg:justify-between"><h2 className="h2">{s.title}</h2><p className="max-w-md text-lg text-mist">{s.lead}</p></div>
        <div data-stagger className="grid gap-4 lg:grid-cols-6 lg:gap-5">
          <Card kind="rail" className="lg:col-span-4" stage="h-64 md:h-[25rem]" />
          <Card kind="road" className="lg:col-span-2" stage="h-60 md:h-80 lg:h-full lg:min-h-72" />
          <Card kind="air" className="lg:col-span-2" stage="h-60 md:h-80 lg:h-full lg:min-h-72" />
          <Card kind="multi" className="lg:col-span-4" stage="h-72 md:h-[27rem]" />
          <article ref={wide} onPointerMove={spot} className="card glass grid lg:col-span-6 lg:grid-cols-[1.05fr_1fr]">
            <div className="relative order-2 flex flex-col p-6 pt-0 md:p-10 lg:order-1 lg:py-12">
              <h3 className="text-2xl md:text-[2.1rem]">{f.t}</h3><p className="mt-4 max-w-lg text-lg text-mist">{f.d}</p>
              <ul className="mt-7 grid gap-x-8 gap-y-3 sm:grid-cols-2">{s.extra.map((x) => <li key={x} className="flex items-baseline gap-3"><span aria-hidden className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-lilac shadow-[0_0_10px_2px_#7c3aed]" />{x}</li>)}</ul>
              <a href="#calc" className="btn btn-ghost mt-9 self-start">{s.cta}<Arrow /></a>
            </div>
            <MiniStage kind="forwarding" host={wide} className="relative order-1 h-64 md:h-96 lg:order-2 lg:h-auto lg:min-h-[27rem]" />
          </article>
        </div>
      </div>
    </section>
  )
}
