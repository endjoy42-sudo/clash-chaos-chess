import { NextResponse } from 'next/server'
export async function POST(req: Request) {
try {
const b = await req.json()
const text = String(b?.text || '').trim().slice(0, 2000)
if (!text) return NextResponse.json({ ok: false }, { status: 400 })
const item = { id: String(Date.now()), from: String(b?.playerId || 'anon').slice(0, 24), text, at: Date.now() }
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
if (url && token) await fetch(`${url}/lpush/support`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(item) }).catch(() => {})
const bot = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.SUPPORT_CHAT_ID
if (bot && chat) await fetch(`https://api.telegram.org/bot${bot}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text: `🛟 ${item.from}: ${text}` }) }).catch(() => {})
return NextResponse.json({ ok: true })
} catch { return NextResponse.json({ ok: false }, { status: 500 }) }
}
