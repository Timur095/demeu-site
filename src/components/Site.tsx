'use client'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { DICTS, type Lang } from '@/lib/i18n'
import { useTier } from '@/lib/quality'
import { About } from './About'
import { Advantages } from './Advantages'
import { Contacts, Footer } from './Contacts'
import { LangCtx } from './ctx'
import { Geography } from './Geography'
import { Header } from './Header'
import { Hero } from './Hero'
import { Partners } from './Partners'
import { Quote } from './Quote'
import { Services } from './Services'
import { usePageMotion } from './useReveal'

const MiniRenderer = lazy(() => import('./three/MiniRenderer'))

/** The shared renderer for card models starts only when the visitor gets near the services. */
function MiniMount() {
  const tier = useTier(), [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setNear(true); io.disconnect() } }, { rootMargin: '900px 0px' })
    for (const id of ['services', 'advantages']) { const el = document.getElementById(id); if (el) io.observe(el) }
    return () => io.disconnect()
  }, [])
  return near && tier && tier !== 'none' ? <Suspense fallback={null}><MiniRenderer /></Suspense> : null
}

export function Site({ lang, go }: { lang: Lang; go?: (l: Lang) => void }) {
  const root = useRef<HTMLElement>(null), t = DICTS[lang]
  usePageMotion(root, lang)
  return (
    <LangCtx value={{ lang, go }}>
      <a href="#main" className="btn btn-main fixed left-4 top-4 z-[60] -translate-y-24 focus:translate-y-0">{t.a11y.skip}</a>
      <Header />
      <main ref={root} id="main"><Hero /><About /><Services /><Geography /><Advantages /><Partners /><Quote /><Contacts /></main>
      <Footer />
      <MiniMount />
    </LangCtx>
  )
}
