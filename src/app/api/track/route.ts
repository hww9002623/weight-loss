import { pushEvent } from '@/lib/eventBus'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || req.headers.get('x-real-ip')
      || 'unknown'
    const ua = req.headers.get('user-agent') || 'unknown'

    const body = await req.json()
    const { type, data } = body

    if (!['visit', 'click', 'question'].includes(type)) {
      return Response.json({ error: 'invalid type' }, { status: 400 })
    }

    pushEvent({ type, ip, ua, data: data || {} })

    return Response.json({ ok: true })
  } catch {
    return Response.json({ error: 'bad request' }, { status: 400 })
  }
}
