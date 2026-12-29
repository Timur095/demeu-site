'use client'
import { asset } from '@/lib/asset'
import { PARTNERS } from '@/lib/company'
import { useT } from './ctx'

export function Partners() {
  const { t } = useT(), p = t.partners
  return (
    <section id="partners" className="relative pt-28 lg:pt-44">
      <div className="shell">
        <div data-rise className="mb-10 flex flex-col gap-5 lg:mb-14 lg:flex-row lg:items-end lg:justify-between"><h2 className="h2">{p.title}</h2><p className="max-w-md text-lg text-mist">{p.lead}</p></div>
        <ul data-stagger className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {PARTNERS.map((x) => (
            <li key={x.name}>
              <a href={x.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col rounded-3xl bg-gradient-to-b from-lilac/50 to-blue/25 p-px transition-shadow duration-500 hover:shadow-[0_24px_70px_-20px_#7c3aedcc]">
                <span className="relative block h-36 rounded-t-[calc(1.5rem-1px)] bg-[linear-gradient(170deg,#ffffff,#e8ecf9)] md:h-48">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(x.logo)} alt="" width={x.w} height={x.h} loading="lazy" className="absolute inset-0 m-auto h-full w-full max-w-64 object-contain p-6 mix-blend-multiply md:p-8" />
                </span>
                <span className="flex flex-1 flex-col justify-center rounded-b-[calc(1.5rem-1px)] bg-[#0f1840] px-3.5 py-4 md:px-6"><span className="text-[0.92rem] font-medium leading-snug md:text-base">{x.name}</span><span className="mt-1 text-sm text-mist underline decoration-lilac/40 underline-offset-4 group-hover:decoration-lilac">{p.visit}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
