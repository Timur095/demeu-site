'use client'
import { useEffect, useRef, useState } from 'react'
import { useT } from './ctx'

const PATH = 'M70 128 C 260 128 300 58 500 58 S 740 128 930 128'
const WAGONS = [0, 34, 60, 86]

/** Draws the visitor's own route. The train moves on as the form is filled in. */
export function RouteSketch({ origin, destination, progress }: { origin: string; destination: string; progress: number }) {
  const { t } = useT(), q = t.quote, path = useRef<SVGPathElement>(null), cars = useRef<(SVGGElement | null)[]>([]), pos = useRef(0), [len, setLen] = useState(0)
  useEffect(() => { setLen(path.current!.getTotalLength()) }, [])
  useEffect(() => {
    if (!len) return
    const target = 120 + progress * (len - 150), quick = matchMedia('(prefers-reduced-motion: reduce)').matches; let raf = 0
    const place = () => {
      pos.current = quick || Math.abs(target - pos.current) < 0.4 ? target : pos.current + (target - pos.current) * 0.05
      WAGONS.forEach((o, i) => { const a = path.current!.getPointAtLength(pos.current - o - 9), b = path.current!.getPointAtLength(pos.current - o + 9); cars.current[i]?.setAttribute('transform', `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`) })
      if (pos.current !== target) raf = requestAnimationFrame(place)
    }
    place(); return () => cancelAnimationFrame(raf)
  }, [len, progress])
  const name = (s: string, d: string) => s.trim() || d
  return (
    <div className="relative border-b border-lilac/15 bg-[radial-gradient(ellipse_60%_120%_at_50%_0%,#3b2aa055,transparent)] px-2 pb-5 pt-3 md:px-8" role="img" aria-label={`${q.scene}: ${name(origin, q.from)} – ${name(destination, q.to)}`}>
      <svg viewBox="0 20 1000 140" className="block w-full" aria-hidden>
        <defs><linearGradient id="rs" x1="0" x2="1"><stop stopColor="#3b82f6" /><stop offset="1" stopColor="#a78bfa" /></linearGradient><filter id="rg" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="7" /></filter></defs>
        <path d={PATH} fill="none" stroke="#33408a" strokeWidth="11" strokeDasharray="2.500 8" /><path d={PATH} fill="none" stroke="#0b1230" strokeWidth="4" />
        <path d={PATH} fill="none" stroke="url(#rs)" strokeWidth="6" filter="url(#rg)" strokeDasharray={`${pos.current ? Math.max(0, progress * len) : 0} 2000`} opacity=".9" style={{ transition: 'stroke-dasharray .9s' }} />
        <path ref={path} d={PATH} fill="none" stroke="url(#rs)" strokeWidth="2.200" />
        {[70, 930].map((x, i) => <g key={x}><circle cx={x} cy="128" r="17" fill="#7c3aed" opacity=".25" /><circle cx={x} cy="128" r="8" fill={i && progress < 1 ? '#0b1230' : '#fff'} stroke="#a78bfa" strokeWidth="3" /></g>)}
        {len > 0 && WAGONS.map((o, i) => (
          <g key={o} ref={(el) => { cars.current[i] = el }}>
            {i === 0 ? <><path d="M-19 -5V-17H8l8 5 4 7Z" fill="#f1f5f9" /><path d="M7 -15h2l5.500 4H7Z" fill="#12205c" /><circle cx="19" cy="-6" r="2" fill="#ffe6b8" /></> : <><rect x="-12" y="-18" width="24" height="12" rx="1.200" fill={i % 2 ? '#7c3aed' : '#2563eb'} /><path d="M-7 -17v10M-2 -17v10M3 -17v10M8 -17v10" stroke="#ffffff33" /></>}
            <path d={`M${i ? -12 : -19} -4.500H${i ? 12 : 20}`} stroke="#8fa0dc" strokeWidth="2" /><circle cx={i ? -7 : -12} cy="-1.500" r="2.600" fill="#dbe3ff" /><circle cx={i ? 7 : 10} cy="-1.500" r="2.600" fill="#dbe3ff" />
          </g>
        ))}
      </svg>
      <div className="flex justify-between gap-6 px-3 text-sm md:px-6 md:text-base"><span className="max-w-[45%] truncate font-medium">{name(origin, q.from)}</span><span className="max-w-[45%] truncate text-right font-medium">{name(destination, q.to)}</span></div>
    </div>
  )
}
