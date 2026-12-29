import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import '../fonts.css'
import '../globals.css'
import { COMPANY, SITE_URL } from '@/lib/company'
import { DICTS, LANGS, langPath, type Lang } from '@/lib/i18n'

type Props = { params: Promise<{ lang?: string[] }> }

export const dynamicParams = false
export const generateStaticParams = () => LANGS.map((l) => ({ lang: l === 'ru' ? [] : [l] }))

async function readLang(params: Props['params']): Promise<Lang> {
  const [l = 'ru', ...rest] = (await params).lang ?? []
  if (rest.length || !LANGS.includes(l as Lang)) notFound()
  return l as Lang
}

export const viewport: Viewport = { themeColor: '#080D20', colorScheme: 'dark' }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await readLang(params)
  const { meta } = DICTS[lang]
  const languages = Object.fromEntries(LANGS.map((l) => [l, langPath(l)]))
  return {
    metadataBase: new URL(SITE_URL),
    title: meta.title,
    description: meta.description,
    alternates: { canonical: langPath(lang), languages: { ...languages, 'x-default': '/' } },
    openGraph: { type: 'website', url: langPath(lang), siteName: COMPANY.name, title: meta.title, description: meta.description, locale: { ru: 'ru_KZ', kk: 'kk_KZ', en: 'en_US' }[lang], images: [{ url: '/og.jpg', width: 1200, height: 630, alt: COMPANY.name }] },
    twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
  }
}

export default async function RootLayout({ children, params }: Props & { children: ReactNode }) {
  const lang = await readLang(params)
  const t = DICTS[lang]
  const schema = {
    '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': `${SITE_URL}/#company`, name: COMPANY.name, legalName: t.contacts.legal, url: SITE_URL,
    image: `${SITE_URL}/og.jpg`, description: t.meta.description, email: COMPANY.email, telephone: ['+77273551120', '+77273551125', '+77772592090'],
    address: { '@type': 'PostalAddress', streetAddress: lang === 'en' ? '280 Baizakov St., office 17' : 'ул. Байзакова, 280, н.п. 17', addressLocality: lang === 'en' ? 'Almaty' : 'Алматы', addressCountry: 'KZ' },
    makesOffer: Object.values(t.services.items).map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.t, description: s.d } })),
  }
  return (
    <html lang={lang}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  )
}
