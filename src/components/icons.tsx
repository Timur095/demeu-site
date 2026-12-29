import type { SVGProps } from 'react'

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', viewBox: '0 0 24 24', width: 20, height: 20, 'aria-hidden': true } as const
type I = SVGProps<SVGSVGElement>
export const Arrow = (p: I) => <svg {...P} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
export const Menu = (p: I) => <svg {...P} {...p}><path d="M4 8h16M4 16h16" /></svg>
export const Close = (p: I) => <svg {...P} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
export const Plus = (p: I) => <svg {...P} {...p}><path d="M12 5v14M5 12h14" /></svg>
export const Minus = (p: I) => <svg {...P} {...p}><path d="M5 12h14" /></svg>
export const Reset = (p: I) => <svg {...P} {...p}><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" /></svg>
export const Pause = (p: I) => <svg {...P} {...p}><path d="M9 6v12M15 6v12" /></svg>
export const Play = (p: I) => <svg {...P} {...p}><path d="M8 5.5v13l10.5-6.5z" /></svg>
export const Check = (p: I) => <svg {...P} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
export const WhatsApp = (p: I) => <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden {...p}><path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.2 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.6c-1.5 0-3-.4-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3a7.900 7.900 0 1 1 6.900 3.800Zm4.400-5.900c-.2-.1-1.400-.7-1.600-.8-.2-.1-.4-.1-.5.1l-.8.900c-.1.200-.3.200-.5.100a6.500 6.500 0 0 1-3.200-2.800c-.2-.4.200-.4.700-1.300.1-.2 0-.3 0-.4l-.7-1.700c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.6.600-.9 1.300-.9 2.100a4 4 0 0 0 .8 2 9 9 0 0 0 3.500 3.100c2 .800 2 .600 2.500.500.7 0 1.400-.6 1.600-1.100.2-.5.2-1 .1-1.100l-.4-.2Z" /></svg>
export const Telegram = (p: I) => <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden {...p}><path d="M21.700 3.700 2.900 11c-.9.400-.9 1.100-.1 1.400l4.800 1.500 1.800 5.700c.2.600.4.700.8.700.4 0 .6-.2.8-.4l2.400-2.300 4.900 3.600c.9.500 1.500.2 1.700-.8l3-15.200c.3-1.300-.5-1.900-1.300-1.500ZM8.700 13.600l9.300-5.900c.4-.3.800-.1.500.2l-7.700 7-.3 3.200-1.800-4.500Z" /></svg>

/** Original DEMEU mark. On a dark background the navy body becomes white and the horse is cut out. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="20 32 60 36" className={className} aria-hidden>
      <path d="M22 34 43 50 22 66Z" fill="#B58A58" />
      <path fill="#F1F5F9" fillRule="evenodd" d="M28 34H54C68 34 78 41 78 50 78 59 68 66 54 66H28ZM28 34C38 34 46 39 49 44 50 46 52 47 53 47 54 47 55 49 53 50 51 51 48 50 46 49 45 51 44 54 42 56 38 61 33 64 28 66Z" />
    </svg>
  )
}
export function Brand() {
  return (
    <span className="flex items-center gap-3">
      <Logo className="h-7 w-auto" />
      <span className="flex flex-col leading-none"><span className="text-[1.02rem] font-semibold tracking-[0.1em]">DEMEU</span><span className="mt-1 text-[0.62rem] tracking-[0.06em] text-mist">Trading and Logistics</span></span>
    </span>
  )
}
