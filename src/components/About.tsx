'use client'
import { lazy, useEffect, useRef } from 'react'
import { useT } from './ctx'
import { SceneShell } from './three/SceneShell'
import { ScrollTrigger } from './useReveal'

const TerminalScene = lazy(() => import('./three/TerminalScene'))

export function About() {
  const { t } = useT(), a = t.about, progress = useRef(0.4), stage = useRef<HTMLDivElement>(null)
  useEffect(() => { const s = ScrollTrigger.create({ trigger: stage.current, start: 'top bottom', end: 'bottom top', onUpdate: (x) => { progress.current = x.progress } }); return () => s.kill() }, [])
  return (
    <section id="about" className="relative pt-24 lg:pt-36">
      <div className="shell grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <h2 data-rise className="h2">{a.title}</h2>
        <div data-rise className="space-y-5 text-lg text-mist lg:pt-3"><p className="text-ice">{a.p1}</p><p>{a.p2}</p></div>
      </div>

      <div ref={stage} className="relative mt-6 h-[72vw] max-h-[44rem] min-h-[24rem] lg:-mt-4 lg:h-[50vw]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_50%_at_50%_55%,#2a2a8a66,transparent)]" />
        <SceneShell className="melt" poster="/posters/terminal.webp" label={a.scene} shadows fov={24} position={[66, 54, 81]}>{(tier) => <TerminalScene tier={tier} progress={progress} />}</SceneShell>
      </div>

      <div className="shell relative">
        <dl data-rise className="grid border-y border-lilac/20 md:grid-cols-3">
          {a.facts.map((f, i) => (
            <div key={f.label} className={`flex items-center gap-5 py-6 md:py-9 ${i ? 'border-t border-lilac/20 md:border-l md:border-t-0 md:pl-8' : ''} md:pr-6`}>
              <dd className="min-w-[3.6rem] bg-gradient-to-b from-white to-lilac bg-clip-text text-6xl font-medium tracking-tighter text-transparent lg:text-7xl"><span data-count={f.value}>{f.value}</span>{f.suffix}</dd>
              <dt className="order-last max-w-[15rem] text-mist">{f.label}</dt>
            </div>
          ))}
        </dl>
        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <figure data-rise className="glass relative overflow-hidden rounded-[1.75rem] p-8 md:p-12">
            <div aria-hidden className="absolute -right-16 -top-24 size-80 rounded-full bg-violet/30 blur-[80px]" />
            <figcaption className="relative text-lg text-lilac">{a.missionTitle}</figcaption>
            <blockquote className="relative mt-5 text-2xl font-normal leading-snug tracking-tight md:text-[2.1rem]">{a.mission}</blockquote>
          </figure>
          <ul data-rise className="flex flex-col justify-center divide-y divide-lilac/15">
            {a.points.map((p) => <li key={p.t} className="py-5 first:pt-0 last:pb-0"><h3 className="text-xl">{p.t}</h3><p className="mt-1.5 text-mist">{p.d}</p></li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}
