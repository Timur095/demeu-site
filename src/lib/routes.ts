import cities from '@/data/cities.json'

export type CityId = keyof typeof cities
export type RouteKind = 'asia' | 'transit'
export const CITIES = cities as unknown as Record<CityId, [number, number]>
export const CITY_IDS = Object.keys(cities) as CityId[]

/** Links published on the current demeu.pro map. Add a route here only after the company confirms it. */
export const ROUTES: { from: CityId; to: CityId; kind: RouteKind }[] = [
  { from: 'beijing', to: 'almaty', kind: 'asia' },
  { from: 'shanghai', to: 'almaty', kind: 'asia' },
  { from: 'almaty', to: 'moscow', kind: 'transit' },
  { from: 'almaty', to: 'yekaterinburg', kind: 'transit' },
  { from: 'almaty', to: 'novosibirsk', kind: 'transit' },
  { from: 'almaty', to: 'istanbul', kind: 'transit' },
  { from: 'almaty', to: 'tashkent', kind: 'transit' },
  { from: 'almaty', to: 'bishkek', kind: 'transit' },
  { from: 'moscow', to: 'spb', kind: 'transit' },
  { from: 'moscow', to: 'berlin', kind: 'transit' },
  { from: 'novosibirsk', to: 'vladivostok', kind: 'transit' },
  { from: 'tashkent', to: 'dushanbe', kind: 'transit' },
  { from: 'tashkent', to: 'ashgabat', kind: 'transit' },
]

/** Chain of links from Almaty to a city, so choosing a city lights the whole way. */
export function pathTo(city: CityId): number[] {
  const prev = new Map<CityId, [CityId, number]>()
  const queue: CityId[] = ['almaty']
  while (queue.length) {
    const at = queue.shift()!
    ROUTES.forEach((r, i) => {
      const next = r.from === at ? r.to : r.to === at ? r.from : null
      if (next && next !== 'almaty' && !prev.has(next)) { prev.set(next, [at, i]); queue.push(next) }
    })
  }
  const out: number[] = []
  for (let c = city; prev.has(c); c = prev.get(c)![0]) out.push(prev.get(c)![1])
  return out
}
