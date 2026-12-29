'use client'
import { COMPANY } from '@/lib/company'
import { useT } from './ctx'
import { Brand, Telegram, WhatsApp } from './icons'

export function Contacts() {
  const { t, lang } = useT(), c = t.contacts
  return (
    <section id="contacts" className="relative pt-28 lg:pt-44">
      <div className="shell grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div data-rise>
          <h2 className="h2">{c.title}</h2>
          <p className="mt-6 text-lg">{c.legal}</p>
          <dl className="mt-8 divide-y divide-lilac/15 border-y border-lilac/15 text-lg">
            <div className="py-5"><dt className="text-sm text-mist">{c.office}</dt><dd className="mt-1">{c.address}</dd></div>
            <div className="grid gap-5 py-5 sm:grid-cols-2">
              <div><dt className="text-sm text-mist">{c.phones}</dt>{COMPANY.phones.map((p) => <dd key={p.href} className="mt-1"><a className="link" href={p.href}>{p.label}</a></dd>)}</div>
              <div><dt className="text-sm text-mist">{c.mobile}</dt><dd className="mt-1"><a className="link" href={COMPANY.mobile.href}>{COMPANY.mobile.label}</a></dd></div>
            </div>
            <div className="py-5"><dt className="text-sm text-mist">{c.email}</dt><dd className="mt-1"><a className="link" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></dd></div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-ghost" href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer"><WhatsApp className="text-[#4ade80]" />WhatsApp</a>
            <a className="btn btn-ghost" href={COMPANY.telegram} target="_blank" rel="noopener noreferrer"><Telegram className="text-[#60b5ff]" />Telegram</a>
          </div>
        </div>
        <div data-rise className="glass flex flex-col overflow-hidden rounded-[1.75rem] p-2">
          <div className="relative min-h-[24rem] flex-1 overflow-hidden rounded-[1.35rem] bg-[#0d1536]">
            <p className="absolute inset-0 grid place-items-center p-8 text-center text-mist">{c.address}</p>
            <iframe title={c.map} src={COMPANY.mapEmbed(lang)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0" style={{ filter: 'invert(.91) hue-rotate(188deg) saturate(.75) brightness(.95)' }} />
          </div>
          <div className="flex flex-wrap gap-x-7 gap-y-2 px-4 py-4"><a className="link" href={COMPANY.map2gis} target="_blank" rel="noopener noreferrer">{c.open2gis}</a><a className="link" href={COMPANY.mapGoogle} target="_blank" rel="noopener noreferrer">{c.openGoogle}</a></div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const { t } = useT()
  const links = [['about', t.nav.about], ['services', t.nav.services], ['geography', t.nav.geography], ['partners', t.nav.partners], ['calc', t.nav.calc], ['contacts', t.nav.contacts]]
  return (
    <footer className="mt-28 border-t border-lilac/15 bg-[#0a1029] lg:mt-40">
      <div className="shell flex flex-col gap-10 py-14 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-sm"><Brand /><p className="mt-5 text-mist">{t.footer.desc}</p></div>
        <nav aria-label={t.footer.desc} className="grid grid-cols-2 gap-x-12 gap-y-3 sm:grid-cols-3">{links.map(([id, l]) => <a key={id} href={`#${id}`} className="py-1 text-mist transition-colors hover:text-ice">{l}</a>)}</nav>
      </div>
      <div className="shell border-t border-lilac/10 py-6 text-sm text-mist">© {new Date().getFullYear()} DEMEU Trading and Logistics. {t.footer.rights}</div>
    </footer>
  )
}
