import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/company'

export default function robots(): MetadataRoute.Robots {
  // Test addresses (previews and *.vercel.app) stay out of search results until a real domain is attached.
  const { VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL: host } = process.env
  if (VERCEL_ENV && (VERCEL_ENV !== 'production' || host?.endsWith('.vercel.app'))) return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${SITE_URL}/sitemap.xml` }
}
