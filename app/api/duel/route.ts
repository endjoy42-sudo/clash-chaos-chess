import { NextResponse } from 'next/server'

interface MsgItem { seq: number; from: 'host' | 'guest'; payload: unknown }
interface RoomMeta { code: string; guestJoined: boolean; updatedAt: number }

const memMeta = (globalThis as unknown as { __cccMeta?: Map<string, RoomMeta> }).__cccMeta ?? new Map<string, RoomMeta>()
const memMsgs = (globalThis as unknown as { __cccMsgs?: Map<string, MsgItem[]> }).__cccMsgs ?? new Map<string, MsgItem[]>()
;(globalThis as unknown as { __cccMeta?: Map<string, RoomMeta> }).__cccMeta = memMeta
;(globalThis as unknown as { __cccMsgs?: Map<string, MsgItem[]> }).__cccMsgs = memMsgs

const env = () => ({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
})

async function redisPipe(cmds: (string | number)[][]) {
  const { url, token } = env()
  if (!url || !token) return null
  try {
    const r = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(cmds),
      cache: 'no-store',
    })
    return (await r.json()) as { result?: unknown }[]
  } catch {
    return null
  }
}

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams
  const code = (u.get('code') || '').trim()
  const after = Number(u.get('after') || 0)
  const role = u.get('role') === 'guest' ? 'guest' : 'host'
  if (!/^\d{6}$/.test(code)) return NextResponse.json({ error: 'Bad code' }, { status: 400 })

  const pipe = await redisPipe([
    ['GET', `rmeta:${code}`],
    ['LRANGE', `rmsgs:${code}`, 0, -1],
  ])
  if (pipe) {
    const meta: RoomMeta | null = pipe[0]?.result ? JSON.parse(String(pipe[0].result)) : memMeta.get(code) ?? null
    const rawList: string[] = Array.isArray(pipe[1]?.result) ? (pipe[1].result as string[]) : []
    const parsed: MsgItem[] = rawList.map((s) => { try { return JSON.parse(s) } catch { return null } }).filter(Boolean)
    const guestJoined = Boolean(meta?.guestJoined || parsed.some((m) => m.from === 'guest'))
    return NextResponse.json({
      guestJoined,
      msgs: parsed.filter((m) => m.seq > after && m.from !== role),
      idle: 0,
    })
  }

  const meta = memMeta.get(code)
  const msgs = memMsgs.get(code) ?? []
  return NextResponse.json({
    guestJoined: Boolean(meta?.guestJoined || msgs.some((m) => m.from === 'guest')),
    msgs: msgs.filter((m) => m.seq > after && m.from !== role),
    idle: 0,
  })
}

export async function POST(req: Request) {
  const body = await req.json()
  const code = String(body?.code || '').trim()
  if (!/^\d{6}$/.test(code)) return NextResponse.json({ ok: false }, { status: 400 })
  const role = body.role === 'guest' ? 'guest' : 'host'

  if (body.action === 'host') {
    const meta: RoomMeta = { code, guestJoined: false, updatedAt: Date.now() }
    memMeta.set(code, meta)
    memMsgs.set(code, [])
    await redisPipe([
      ['SET', `rmeta:${code}`, JSON.stringify(meta), 'EX', 7200],
      ['DEL', `rmsgs:${code}`],
      ['DEL', `rseq:${code}`],
    ])
    return NextResponse.json({ ok: true, code })
  }

  if (body.action === 'join') {
    const meta: RoomMeta = { code, guestJoined: true, updatedAt: Date.now() }
    memMeta.set(code, meta)
    await redisPipe([['SET', `rmeta:${code}`, JSON.stringify(meta), 'EX', 7200]])
    return NextResponse.json({ ok: true })
  }

  if (body.action === 'send') {
    const inc = await redisPipe([['INCR', `rseq:${code}`]])
    let seq = Number(inc?.[0]?.result || 0)
    if (!seq) {
      const list = memMsgs.get(code) ?? []
      seq = (list[list.length - 1]?.seq ?? 0) + 1
    }
    const item: MsgItem = { seq, from: role, payload: body.msg }
    const list = memMsgs.get(code) ?? []
    list.push(item)
    memMsgs.set(code, list.slice(-400))

    await redisPipe([
      ['RPUSH', `rmsgs:${code}`, JSON.stringify(item)],
      ['LTRIM', `rmsgs:${code}`, -250, -1],
      ['EXPIRE', `rmsgs:${code}`, 7200],
      ['EXPIRE', `rseq:${code}`, 7200],
    ])
    return NextResponse.json({ ok: true, seq })
  }

  return NextResponse.json({ ok: false }, { status: 400 })
}
