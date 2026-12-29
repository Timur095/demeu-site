import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/company'
import { LANGS, langPath } from '@/lib/i18n'

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(LANGS.map((l) => [l, SITE_URL + langPath(l)]))
  return LANGS.map((l) => ({ url: SITE_URL + langPath(l), changeFrequency: 'monthly', priority: l === 'ru' ? 1 : 0.9, alternates: { languages } }))
}
