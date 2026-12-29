import { leadSchema, leadText } from '@/lib/lead'

export const runtime = 'nodejs'

const WINDOW = 10 * 60_000
const LIMIT = 6
const hits = new Map<string, number[]>()

/** Best effort: the counter lives in one server instance. */
function limited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > LIMIT
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return Response.json({ ok: false, error: 'bad_request' }, { status: 400 })
  // Hidden field: people never see it, bots fill it in.
  if (typeof (body as Record<string, unknown>).website === 'string' && (body as Record<string, string>).website) return Response.json({ ok: true })

  const parsed = leadSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ ok: false, error: 'invalid', fields: parsed.error.issues.map((i) => i.path[0]) }, { status: 422 })
  }
  if (limited(req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local')) {
    return Response.json({ ok: false, error: 'rate_limited' }, { status: 429 })
  }

  const token = process.env.TELEGRAM_BOT_TOKEN
  const chat = process.env.TELEGRAM_CHAT_ID
  // 200 with ok:false: a missing key is a set-up state, and the e-mail channel may still deliver.
  if (!token || !chat) return Response.json({ ok: false, error: 'telegram_not_configured' })

  try {
    // HTML mode with escaping. The old Markdown mode lost requests that contained _ or *.
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: leadText(parsed.data, (s) => `<b>${s}</b>`, esc), parse_mode: 'HTML' }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) {
      console.error('Telegram rejected a lead', res.status)
      return Response.json({ ok: false, error: 'telegram_failed' }, { status: 502 })
    }
    return Response.json({ ok: true })
  } catch {
    console.error('Telegram is unreachable')
    return Response.json({ ok: false, error: 'telegram_failed' }, { status: 502 })
  }
}
