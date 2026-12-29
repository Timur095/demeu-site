'use client'
import { createContext, use } from 'react'
import { DICTS, langPath, type Lang } from '@/lib/i18n'

export const LangCtx = createContext<{ lang: Lang; go?: (l: Lang) => void }>({ lang: 'ru' })
export function useT() { const { lang, go } = use(LangCtx); return { lang, go, t: DICTS[lang] } }

export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, go, t } = useT()
  return (
    <div role="group" aria-label={t.a11y.lang} className={`flex items-center gap-0.5 text-sm ${className}`}>
      {(['ru', 'kk', 'en'] as const).map((l) => (
        <a key={l} href={langPath(l)} hrefLang={l} lang={l} aria-current={l === lang ? 'true' : undefined}
          onClick={(e) => {
            try { localStorage.setItem('siteLang', l) } catch {}
            if (go) { e.preventDefault(); go(l) } else if (location.hash) { e.preventDefault(); location.assign(langPath(l) + location.hash) }
          }}
          className={`grid h-10 min-w-10 place-items-center rounded-lg px-1.5 font-medium transition-colors ${l === lang ? 'bg-lilac/20 text-ice' : 'text-mist hover:text-ice'}`}>{l.toUpperCase()}</a>
      ))}
    </div>
  )
}
