import { Site } from '@/components/Site'
import type { Lang } from '@/lib/i18n'

export default async function Page({ params }: { params: Promise<{ lang?: string[] }> }) {
  const lang = ((await params).lang?.[0] ?? 'ru') as Lang
  return <Site lang={lang} />
}
