'use client'
import { useRef, useState, type FormEvent } from 'react'
import { COMPANY } from '@/lib/company'
import { leadSchema, leadText, type Lead, type LeadField } from '@/lib/lead'
import { useT } from './ctx'
import { Arrow, Check, WhatsApp } from './icons'
import { RouteSketch } from './RouteSketch'

const EMPTY: Record<LeadField, string> = { origin: '', destination: '', cargoType: '', weight: '', name: '', position: '', phone: '', email: '' }
const CARGO: LeadField[] = ['origin', 'destination', 'cargoType', 'weight'], PERSON: LeadField[] = ['name', 'position', 'phone', 'email']
const REQUIRED: LeadField[] = ['origin', 'destination', 'cargoType', 'weight', 'name', 'phone']
const AUTO: Partial<Record<LeadField, string>> = { name: 'name', position: 'organization-title', phone: 'tel', email: 'email' }

/** Same two channels as before: Telegram (now through our server) and a copy by e-mail via Web3Forms. */
async function send(lead: Lead, trap: string) {
  if ((globalThis as { __DEMEU_ASSETS?: unknown }).__DEMEU_ASSETS) throw new Error('The offline preview does not send requests')
  const post = async (url: string, body: unknown) => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) })
    const j = await r.json().catch(() => null)
    if (!r.ok || !(j?.ok ?? j?.success)) throw new Error(`${url} ${r.status}`)
  }
  const jobs = [post('/api/lead', { ...lead, website: trap })]
  const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY
  if (key && !trap) jobs.push(post('https://api.web3forms.com/submit', { access_key: key, subject: 'Новая заявка на расчет логистики DEMEU', from_name: 'Сайт DEMEU', message: leadText(lead) }))
  const done = await Promise.allSettled(jobs)
  if (!done.some((d) => d.status === 'fulfilled')) throw new Error('No channel accepted the request')
}

export function Quote() {
  const { t } = useT(), q = t.quote
  const [v, setV] = useState(EMPTY), [err, setErr] = useState<Partial<Record<LeadField, string>>>({}), [state, setState] = useState<'idle' | 'sending' | 'ok' | 'fail'>('idle')
  const form = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null)

  const check = (values: typeof EMPTY) => {
    const r = leadSchema.safeParse(values), e: Partial<Record<LeadField, string>> = {}
    if (!r.success) for (const i of r.error.issues) e[i.path[0] as LeadField] ??= i.message
    return { lead: r.success ? r.data : null, e }
  }
  const valid = (f: LeadField) => !!v[f].trim() && !check(v).e[f]
  const change = (f: LeadField, x: string) => { const n = { ...v, [f]: x }; setV(n); if (err[f]) setErr({ ...err, [f]: check(n).e[f] }) }
  const blur = (f: LeadField) => { if (v[f].trim()) setErr({ ...err, [f]: check(v).e[f] }) }

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (state === 'sending') return
    const { lead, e } = check(v); setErr(e)
    if (!lead) { const bad = [...CARGO, ...PERSON].find((f) => e[f]); (form.current?.elements.namedItem(bad!) as HTMLElement | null)?.focus(); return }
    setState('sending')
    try { await send(lead, String(new FormData(ev.currentTarget).get('website') ?? '')); setState('ok'); requestAnimationFrame(() => done.current?.focus()) }
    catch { setState('fail') }
  }

  const input = (f: LeadField) => (
    <div key={f}>
      <label htmlFor={`q-${f}`} className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3"><span className="font-medium">{q.fields[f]}</span>{!REQUIRED.includes(f) && <span className="text-sm text-mist">{q.optional}</span>}</label>
      <input id={`q-${f}`} name={f} className="field" value={v[f]} onChange={(e) => change(f, e.target.value)} onBlur={() => blur(f)} placeholder={q.hints[f]} autoComplete={AUTO[f] ?? 'off'}
        type={f === 'email' ? 'email' : f === 'phone' ? 'tel' : 'text'} inputMode={f === 'weight' ? 'decimal' : undefined} required={REQUIRED.includes(f)} aria-invalid={!!err[f]} aria-describedby={err[f] ? `q-${f}-e` : undefined} />
      {err[f] && <p id={`q-${f}-e`} className="mt-1.5 text-sm text-[#ffa3b3]">{q.errors[err[f]!] ?? q.errors.required}</p>}
    </div>
  )

  return (
    <section id="calc" className="relative pt-28 lg:pt-44">
      <div className="shell">
        <div data-rise className="mb-8 flex flex-col gap-5 lg:mb-12 lg:flex-row lg:items-end lg:justify-between"><h2 className="h2">{q.title}</h2><p className="max-w-lg text-lg text-mist">{q.lead}</p></div>
        <div className="glass overflow-hidden rounded-[1.75rem]">
          <RouteSketch origin={v.origin} destination={v.destination} progress={state === 'ok' ? 1 : (REQUIRED.filter(valid).length / REQUIRED.length) * 0.9} />
          {state === 'ok' ? (
            <div ref={done} tabIndex={-1} role="status" className="flex flex-col items-start gap-5 p-6 outline-none md:p-12">
              <span className="grid size-14 place-items-center rounded-full bg-gradient-to-br from-blue to-violet shadow-[0_0_40px_#7c3aed99]"><Check width={28} height={28} /></span>
              <h3 className="text-3xl md:text-4xl">{q.okTitle}</h3><p className="max-w-xl text-lg text-mist">{q.okText} {q.okMore}</p>
              <div className="flex flex-wrap gap-3">
                <a className="btn btn-main" target="_blank" rel="noopener noreferrer" href={`${COMPANY.whatsapp}?text=${encodeURIComponent(q.wa(v.name, `${v.origin} – ${v.destination}`, `${v.cargoType} (${v.weight} ${q.tons})`))}`}><WhatsApp />{q.okWa}</a>
                <button type="button" className="btn btn-ghost" onClick={() => { setV(EMPTY); setErr({}); setState('idle') }}>{q.again}</button>
              </div>
            </div>
          ) : (
            <form ref={form} onSubmit={submit} noValidate className="grid gap-10 p-6 md:p-10 lg:grid-cols-2 lg:gap-14 lg:p-12">
              <fieldset className="space-y-5"><legend className="mb-5 text-2xl font-medium tracking-tight">{q.cargo}</legend>{CARGO.map(input)}</fieldset>
              <fieldset className="space-y-5"><legend className="mb-5 text-2xl font-medium tracking-tight">{q.contact}</legend>{PERSON.map(input)}</fieldset>
              <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
              <div className="flex flex-col gap-5 lg:col-span-2 lg:flex-row lg:items-center">
                <button type="submit" className="btn btn-main min-w-64 !min-h-14 text-lg" disabled={state === 'sending'}>{state === 'sending' ? q.sending : <>{q.submit}<Arrow /></>}</button>
                <p role="alert" className="text-[#ffb3c0]">{state === 'fail' && <>{q.fail} <a className="link whitespace-nowrap" href={COMPANY.mobile.href}>{COMPANY.mobile.label}</a></>}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
