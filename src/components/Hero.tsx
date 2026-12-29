'use client'
import { lazy, useEffect, useRef } from 'react'
import { motion, usePlaying, useReducedMotion } from '@/lib/motion'
import { useTier } from '@/lib/quality'
import { useT } from './ctx'
import { Arrow, Pause, Play } from './icons'
import { SceneShell } from './three/SceneShell'
import { gsap, ScrollTrigger } from './useReveal'

const HeroScene = lazy(() => import('./three/HeroScene'))

export function Hero() {
  const { t } = useT(), section = useRef<HTMLElement>(null), first = useRef<HTMLDivElement>(null), second = useRef<HTMLDivElement>(null), progress = useRef(0)
  const playing = usePlaying(), reduced = useReducedMotion(), tier = useTier()

  useEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: section.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { progress.current = s.progress } })
      const tl = gsap.timeline({ scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: 0.4 } })
      tl.to(first.current, { yPercent: -14, autoAlpha: 0, duration: 0.3, ease: 'power1.in' }, 0.06)
        .fromTo(second.current, { y: 70, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.28, ease: 'power2.out' }, 0.5).to({}, { duration: 0.2 })
    })
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={section} id="top" className={`relative ${reduced ? '' : 'h-[230svh]'}`}>
      <div className={`${reduced ? 'relative' : 'sticky top-0'} h-svh min-h-[38rem] overflow-hidden`}>
        <SceneShell eager poster="/posters/hero.webp" posterTall="/posters/hero-tall.webp" label={t.hero.scene} shadows fov={36} position={[33, 2.7, 9.6]}>
          {(tier) => <HeroScene tier={tier} progress={progress} />}
        </SceneShell>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#080d20e0_0%,#080d2099_34%,transparent_60%)] lg:bg-[linear-gradient(95deg,#080d20ee_0%,#080d20b8_30%,#080d2040_52%,transparent_66%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night to-transparent" />

        <div ref={first} className="shell absolute inset-x-0 top-28 lg:top-1/2 lg:-translate-y-[46%]">
          <h1 className="text-[clamp(2.1rem,8.6vw,3.4rem)] lg:text-[clamp(2.9rem,4.25vw,5.2rem)]">
            {t.hero.title.map((l) => <span key={l} className="block">{l}</span>)}
          </h1>
          <p className="mt-5 max-w-[34rem] text-[1.05rem] text-[#d5dcf0] md:text-xl lg:mt-7">{t.hero.subtitle}</p>
          <div className="mt-7 flex flex-col gap-3 xs:flex-row lg:mt-10">
            <a href="#calc" className="btn btn-main">{t.hero.calc}<Arrow /></a>
            <a href="#services" className="btn btn-ghost">{t.hero.services}</a>
          </div>
        </div>

        <div ref={second} className={`shell absolute inset-x-0 bottom-20 ${reduced ? 'hidden' : 'invisible'}`}>
          <div className="glass max-w-xl rounded-3xl p-7 md:p-9"><h2 className="text-3xl md:text-[2.6rem]">{t.hero.second.title}</h2><p className="mt-4 text-lg text-[#d5dcf0]">{t.hero.second.text}</p></div>
        </div>

        {!reduced && tier !== 'none' && (
          <button type="button" onClick={() => motion.toggle()} aria-label={playing ? t.a11y.pause : t.a11y.play} title={playing ? t.a11y.pause : t.a11y.play}
            className="absolute bottom-6 right-5 grid size-11 place-items-center rounded-xl border border-lilac/25 bg-night/50 text-mist backdrop-blur-md transition-colors hover:text-ice lg:right-12">{playing ? <Pause /> : <Play />}</button>
        )}
      </div>
    </section>
  )
}
