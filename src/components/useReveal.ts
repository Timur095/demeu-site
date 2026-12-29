'use client'
import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

/**
 * Page motion. Content is visible in the HTML; only blocks still below the screen get an
 * entrance, so nothing is lost without scripts or with reduced motion.
 */
export function usePageMotion(root: RefObject<HTMLElement | null>, key: string) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root.current!)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const below = (sel: string) => gsap.utils.toArray<HTMLElement>(sel).filter((e) => e.getBoundingClientRect().top > innerHeight * 0.95)
      below('[data-rise]').forEach((el) => gsap.from(el, { y: 44, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }))
      gsap.utils.toArray<HTMLElement>('[data-stagger]').filter((e) => e.getBoundingClientRect().top > innerHeight * 0.95).forEach((box) =>
        gsap.from(box.children, { y: 60, z: -260, rotationX: -14, opacity: 0, transformPerspective: 1100, transformOrigin: '50% 100%', duration: 1.1, stagger: 0.09, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: box, start: 'top 82%', once: true } }))
      below('[data-count]').forEach((el) => { const n = Number(el.dataset.count), o = { v: 0 }; gsap.to(o, { v: n, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = String(Math.round(o.v)) }, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }) })
    })
    return () => mm.revert()
  }, [root, key])
}
