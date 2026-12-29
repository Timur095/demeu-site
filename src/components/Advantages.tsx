'use client'
import { useRef } from 'react'
import { useT } from './ctx'
import { spot } from './Services'
import { MiniStage } from './three/MiniStage'
import type { MiniKind } from './three/miniStore'

const KINDS: MiniKind[] = ['experience', 'individual', 'network', 'route', 'support', 'legal']

function Item({ i }: { i: number }) {
  const { t } = useT(), ref = useRef<HTMLLIElement>(null), a = t.advantages.items[i]
  return (
    <li ref={ref} onPointerMove={spot} className={`card glass flex items-center gap-4 p-5 xs:gap-5 md:block md:p-7 ${i % 3 === 1 ? 'lg:translate-y-10' : ''}`}>
      <MiniStage kind={KINDS[i]} host={ref} className="relative size-20 shrink-0 xs:size-24 md:mb-5 md:h-40 md:w-full" />
      <div className="relative min-w-0 break-words hyphens-auto"><h3 className="text-lg xs:text-xl md:text-[1.4rem]">{a.t}</h3><p className="mt-2 text-mist">{a.d}</p></div>
    </li>
  )
}
export function Advantages() {
  const { t } = useT()
  return (
    <section id="advantages" className="relative pt-28 lg:pt-44">
      <div aria-hidden className="absolute inset-x-0 top-1/4 h-2/3 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,#3a1f9a40,transparent)]" />
      <div className="shell relative lg:pb-10"><h2 data-rise className="h2 mb-10 lg:mb-16">{t.advantages.title}</h2>
        <ul data-stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">{KINDS.map((k, i) => <Item key={k} i={i} />)}</ul>
      </div>
    </section>
  )
}
