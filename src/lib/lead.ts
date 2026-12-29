import { z } from 'zod'

/** One schema for the browser and the server. Messages are keys of `quote.errors` in the dictionaries. */
const text = (max: number) => z.string().trim().min(2, 'required').max(max, 'long')

export const leadSchema = z.object({
  name: text(120),
  position: z.string().trim().max(120, 'long').optional().default(''),
  phone: z.string().trim().min(1, 'required').max(40, 'long').refine((v) => /^[+\d\s()./-]+$/.test(v) && v.replace(/\D/g, '').length >= 5, 'phone'),
  email: z.union([z.literal(''), z.email('email').max(160, 'long')]).optional().default(''),
  origin: text(160),
  destination: text(160),
  cargoType: text(200),
  weight: z.string().trim().min(1, 'required').max(20, 'long').refine((v) => Number(v.replace(',', '.')) > 0, 'weight'),
})
export type Lead = z.infer<typeof leadSchema>
export type LeadField = keyof Lead

/** Same wording logisticians already receive from the current site. */
export function leadText(l: Lead, wrap: (label: string) => string = (s) => s, esc: (v: string) => string = (s) => s) {
  return [
    `🚛 ${wrap('Новая заявка с сайта DEMEU!')}`, '',
    `👤 ${wrap('Клиент:')} ${esc(l.name)}`,
    `💼 ${wrap('Должность:')} ${esc(l.position || 'Не указана')}`,
    `📞 ${wrap('Телефон:')} ${esc(l.phone)}`,
    `✉️ ${wrap('Email:')} ${esc(l.email || 'Не указан')}`, '',
    `📍 ${wrap('Маршрут:')} ${esc(l.origin)} ➡️ ${esc(l.destination)}`,
    `📦 ${wrap('Груз:')} ${esc(l.cargoType)}`,
    `⚖️ ${wrap('Вес:')} ${esc(l.weight)} тонн`,
  ].join('\n')
}
