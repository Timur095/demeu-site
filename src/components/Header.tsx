'use client'
import { useEffect, useRef, useState } from 'react'
import { Brand, Close, Menu } from './icons'
import { LangSwitch, useT } from './ctx'

export function Header() {
  const { t } = useT(), [solid, setSolid] = useState(0), [here, setHere] = useState('top')
  const dialog = useRef<HTMLDialogElement>(null)
  const links = [['top', t.nav.home], ['about', t.nav.about], ['services', t.nav.services], ['geography', t.nav.geography], ['partners', t.nav.partners], ['contacts', t.nav.contacts]] as const

  useEffect(() => {
    let raf = 0
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setSolid(Math.min(1, Math.round((scrollY / 420) * 20) / 20))) }
    on(); addEventListener('scroll', on, { passive: true })
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setHere(e.target.id)), { rootMargin: '-45% 0px -54% 0px' })
    ;[...links.map(([id]) => id), 'advantages', 'calc'].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => { removeEventListener('scroll', on); io.disconnect() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5 md:pt-4">
      <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-4 rounded-2xl border px-4 backdrop-blur-xl transition-[padding,box-shadow] duration-300 md:px-5"
        style={{ background: `rgb(10 16 40 / ${0.28 + solid * 0.56})`, borderColor: `rgb(167 139 250 / ${0.1 + solid * 0.14})`, boxShadow: `inset 0 1px 0 rgb(241 245 249 / .08), 0 18px 50px -24px rgb(2 4 16 / ${solid})`, paddingBlock: `${0.75 - solid * 0.2}rem` }}>
        <a href="#top" aria-label={t.a11y.top}><Brand /></a>
        <nav aria-label={t.a11y.nav} className="hidden items-center xl:flex">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={here === id ? 'location' : undefined} className={`rounded-lg px-3 py-2 text-[0.94rem] transition-colors ${here === id ? 'text-ice' : 'text-mist hover:text-ice'}`}>
              <span className={`border-b pb-0.5 transition-colors ${here === id ? 'border-lilac' : 'border-transparent'}`}>{label}</span>
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 md:gap-3">
          <LangSwitch className="hidden sm:flex" />
          <a href="#calc" className="btn btn-main hidden !min-h-11 !px-5 !py-2 text-[0.94rem] md:inline-flex">{t.nav.calc}</a>
          <button type="button" className="grid size-11 place-items-center rounded-xl border border-lilac/25 bg-deep/40 xl:hidden" aria-label={t.a11y.menu} onClick={() => dialog.current?.showModal()}><Menu /></button>
        </div>
      </div>

      <dialog ref={dialog} aria-label={t.a11y.nav} onClick={(e) => { if (e.target === e.currentTarget || (e.target as Element).closest('a')) dialog.current?.close() }}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-[#0a1130] text-ice backdrop:bg-night/70 backdrop:backdrop-blur-sm">
        <div className="flex min-h-full flex-col gap-8 p-5">
          <div className="flex items-center justify-between"><Brand /><button type="button" className="grid size-11 place-items-center rounded-xl border border-lilac/25" aria-label={t.a11y.close} onClick={() => dialog.current?.close()}><Close /></button></div>
          <nav aria-label={t.a11y.nav} className="flex flex-col">
            {links.map(([id, label]) => <a key={id} href={`#${id}`} className="border-b border-lilac/15 py-4 text-2xl font-medium tracking-tight">{label}</a>)}
          </nav>
          <div className="mt-auto flex flex-col gap-5"><LangSwitch /><a href="#calc" className="btn btn-main">{t.nav.calc}</a></div>
        </div>
      </dialog>
    </header>
  )
}
