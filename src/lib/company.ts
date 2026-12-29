export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://demeu.pro').replace(/\/$/, '')

export const COMPANY = {
  name: 'DEMEU Trading and Logistics',
  legal: 'Demeu Trading and Logistics',
  email: 'info@demeu.pro',
  mobile: { label: '+7 (777) 259-20-90', href: 'tel:+77772592090' },
  phones: [
    { label: '+7 (727) 355-11-20', href: 'tel:+77273551120' },
    { label: '+7 (727) 355-11-25', href: 'tel:+77273551125' },
  ],
  whatsapp: 'https://wa.me/77772592090',
  telegram: 'https://t.me/+77772592090',
  mapEmbed: (lang: string) =>
    `https://www.google.com/maps?q=${encodeURIComponent('Алматы, улица Байзакова, 280')}&hl=${lang}&z=16&output=embed`,
  map2gis: `https://2gis.kz/almaty/search/${encodeURIComponent('Байзакова 280')}`,
  mapGoogle: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Алматы, улица Байзакова, 280')}`,
}

/** Partners and logos exactly as on the previous version of the site. */
export const PARTNERS = [
  { name: 'Кедентранссервис', logo: '/partners/kdts.png', url: 'https://kdts.kz/', w: 139, h: 127 },
  { name: 'КТЖ – Грузовые перевозки', logo: '/partners/ktzh.png', url: 'https://ktzh-gp.kz/ru/', w: 210, h: 43 },
  { name: 'ООО «Номад Логистикс»', logo: '/partners/nomad.png', url: 'https://www.nomad-logistics.ru', w: 686, h: 248 },
  { name: 'LV Logistics', logo: '/partners/lv.png', url: 'https://lv-logistics.com/', w: 200, h: 247 },
]
