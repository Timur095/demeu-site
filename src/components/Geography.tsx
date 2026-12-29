'use client'
import { lazy, useRef, useState } from 'react'
import { CITY_IDS, pathTo, ROUTES, type CityId } from '@/lib/routes'
import { useTier } from '@/lib/quality'
import { useT } from './ctx'
import { Minus, Plus, Reset } from './icons'
import type { MapApi } from './three/MapScene'
import { SceneShell } from './three/SceneShell'

const MapScene = lazy(() => import('./three/MapScene'))
/** Label side for crowded places. */
const SIDE: Partial<Record<CityId, 'left' | 'right' | 'below'>> = { tashkent: 'left', dushanbe: 'below', ashgabat: 'left', bishkek: 'right', almaty: 'right', istanbul: 'below' }
const SHIFT = { above: '-translate-x-1/2 -translate-y-[170%]', below: '-translate-x-1/2 translate-y-[55%]', left: '-translate-x-[112%] -translate-y-1/2', right: 'translate-x-[1rem] -translate-y-1/2' }

export function Geography() {
  const { t, lang } = useT(), tier = useTier(), g = t.geography, [city, setCity] = useState<CityId | null>(null)
  const labels = useRef<Partial<Record<CityId, HTMLElement | null>>>({}), api = useRef<MapApi | null>(null)
  const others = CITY_IDS.filter((c) => c !== 'almaty')
  const way: CityId[] = []
  if (city) { let at: CityId = city; way.push(at); pathTo(city).forEach((i) => { at = ROUTES[i].from === at ? ROUTES[i].to : ROUTES[i].from; way.unshift(at) }) }
  const lit = city ? new Set(way) : null
  const tool = 'grid size-11 place-items-center rounded-xl border border-lilac/25 bg-night/60 text-mist backdrop-blur-md transition-colors hover:text-ice'
  return (
    <section id="geography" className="relative overflow-clip pt-28 lg:pt-44">
      <div className="shell relative z-10">
        <div data-rise className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"><h2 className="h2">{g.title}</h2><p className="max-w-md text-lg text-mist">{g.lead}</p></div>
      </div>
      <div className="relative h-[34rem] md:h-[44rem] lg:-mt-6 lg:h-[52rem]">
        <SceneShell className="melt-y" poster={`/posters/map-${lang}.webp`} label={g.scene} shadows fov={42} position={[0.9, 8.6, 9]} touch="pan-y"
          overlay={
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              {CITY_IDS.map((c) => (
                <span key={c} ref={(el) => { labels.current[c] = el }} className={`map-label ${c === 'almaty' || c === city ? '' : 'hidden md:block'}`}>
                  <span className={`block transition-opacity ${SHIFT[SIDE[c] ?? 'above']} ${c === 'almaty' ? 'text-base font-semibold text-white' : c === city ? 'text-[0.95rem] font-medium text-white' : 'text-[0.82rem] text-[#d3daf2]'} ${lit && !lit.has(c) && c !== 'almaty' ? 'opacity-30' : ''}`} style={{ textShadow: '0 1px 6px #050918, 0 0 2px #050918' }}>{t.cities[c]}</span>
                </span>
              ))}
            </div>
          }>
          {(tier) => <MapScene tier={tier} city={city} onPick={setCity} labels={labels} api={api} />}
        </SceneShell>
        {tier !== 'none' && <div className="shell pointer-events-none absolute inset-x-0 bottom-10 z-10 flex justify-end">
          <div className="pointer-events-auto flex flex-col gap-2">
            <button type="button" className={tool} aria-label={g.zoomIn} title={g.zoomIn} onClick={() => api.current?.zoom(0.8)}><Plus /></button>
            <button type="button" className={tool} aria-label={g.zoomOut} title={g.zoomOut} onClick={() => api.current?.zoom(1.25)}><Minus /></button>
            <button type="button" className={tool} aria-label={g.reset} title={g.reset} onClick={() => { api.current?.reset(); setCity(null) }}><Reset /></button>
          </div>
        </div>}
      </div>
      <div className="shell relative z-10">
        <div data-rise className="glass rounded-3xl p-5 md:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <p aria-live="polite" className="min-h-7 text-lg">{city ? <><span className="text-mist">{g.way}: </span>{way.map((c) => t.cities[c]).join(' – ')}</> : g.hint}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-mist">
              <li className="flex items-center gap-2.5"><span className="h-0.5 w-6 rounded bg-[#4f8bff] shadow-[0_0_8px_#4f8bff]" />{g.asia}</li><li className="flex items-center gap-2.5"><span className="h-0.5 w-6 rounded bg-[#9d6bff] shadow-[0_0_8px_#9d6bff]" />{g.transit}</li><li className="flex items-center gap-2.5"><span className="size-2.5 rounded-full bg-white shadow-[0_0_10px_2px_#4f8bff]" />{g.hub}</li>
            </ul>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {[null, ...others].map((c) => <button key={c ?? 'all'} type="button" aria-pressed={city === c} onClick={() => setCity(c)} className={`min-h-11 rounded-xl border px-4 py-2 text-[0.95rem] transition-colors ${city === c ? 'border-lilac bg-violet/45 text-white' : 'border-lilac/20 bg-night/35 text-[#d3daf2] hover:border-lilac/60'}`}>{c ? t.cities[c] : g.all}</button>)}
          </div>
        </div>
      </div>
    </section>
  )
}
