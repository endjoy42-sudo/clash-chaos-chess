import { createHmac } from 'node:crypto'
import { NextResponse } from 'next/server'
export async function requireTg(req: Request, claimedId: string): Promise<NextResponse | null> {
const token = process.env.TELEGRAM_BOT_TOKEN
const initData = req.headers.get('x-tg-init-data')
if (!token || !initData) return null
try {
const params = new URLSearchParams(initData)
const hash = params.get('hash'); params.delete('hash')
const data = [...params.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join('\n')
const secret = createHmac('sha256', 'WebAppData').update(token).digest()
const calc = createHmac('sha256', secret).update(data).digest('hex')
if (calc !== hash) return NextResponse.json({ ok: false, error: 'bad auth' }, { status: 401 })
const user = JSON.parse(params.get('user') || '{}')
const tgId = `TG-${String(user.id).slice(-5)}`
if (claimedId.startsWith('TG-') && claimedId !== tgId) return NextResponse.json({ ok: false, error: 'id mismatch' }, { status: 403 })
return null
} catch { return NextResponse.json({ ok: false, error: 'auth error' }, { status: 401 }) }
}
