import { NextResponse } from 'next/server'
import { requireTg } from '@/lib/chaos/tg-auth'
interface Friend { id: string; name: string; avatar: string; customAvatar?: string; rating: number }
interface SocialBox {
incoming: { fromId: string; fromName: string; fromAvatar: string; fromCustomAvatar?: string; rating: number; at: number }[]
acceptedFriends: Friend[]
removedIds: string[]
friends: string[]
privacy: 'everyone' | 'friends' | 'nobody'
unreadFrom: string[]
duelInvite?: { fromId: string; fromName: string; fromAvatar: string; fromCustomAvatar?: string; code: string; at: number } | null
}
const mem = (globalThis as unknown as { __cccSocial?: Map<string, unknown> }).__cccSocial ?? new Map<string, unknown>()
;(globalThis as unknown as { __cccSocial?: Map<string, unknown> }).__cccSocial = mem
const env = () => ({ url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN })
async function kvGet<T>(key: string, fallback: T): Promise<T> {
const { url, token } = env()
if (!url || !token) return (mem.get(key) as T) ?? fallback
try { const r = await fetch(`${url}/get/${encodeURIComponent(key)}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(6000) }); const j = await r.json(); return j.result ? (JSON.parse(j.result) as T) : fallback } catch { return (mem.get(key) as T) ?? fallback }
}
async function kvSet(key: string, val: unknown) {
mem.set(key, val)
const { url, token } = env(); if (!url || !token) return
try { await fetch(`${url}/set/${encodeURIComponent(key)}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(val), signal: AbortSignal.timeout(6000) }) } catch {}
}
const emptyBox = (): SocialBox => ({ incoming: [], acceptedFriends: [], removedIds: [], friends: [], privacy: 'everyone', unreadFrom: [] })
const dmKey = (a: string, b: string) => `dm:${[a, b].sort().join(':')}`
const norm = (b: SocialBox): SocialBox => ({ ...b, friends: b.friends ?? [], acceptedFriends: b.acceptedFriends ?? [], removedIds: b.removedIds ?? [], incoming: b.incoming ?? [], unreadFrom: b.unreadFrom ?? [] })
export async function GET(req: Request) {
const { searchParams } = new URL(req.url)
const id = (searchParams.get('id') || '').trim().toUpperCase()
const peer = (searchParams.get('peer') || '').trim().toUpperCase()
if (!id) return NextResponse.json({ error: 'No id' }, { status: 400 })
const box = norm(await kvGet<SocialBox>(`social:${id}`, emptyBox()))
if (peer) {
const msgs = await kvGet<{ id: string; from: string; text: string; at: number }[]>(dmKey(id, peer), [])
if (box.unreadFrom.includes(peer)) { box.unreadFrom = box.unreadFrom.filter((x) => x !== peer); await kvSet(`social:${id}`, box) }
return NextResponse.json({ box, msgs })
}
return NextResponse.json({ box })
}
export async function POST(req: Request) {
const body = await req.json()
const action = body?.action
const me = body?.me
const myId = String(me?.playerId || '').trim().toUpperCase()
const targetId = String(body?.targetId || '').trim().toUpperCase()
if (!myId) return NextResponse.json({ ok: false }, { status: 400 })
const guard = await requireTg(req, myId); if (guard) return guard
const myBox = norm(await kvGet<SocialBox>(`social:${myId}`, emptyBox()))
if (action === 'privacy') { myBox.privacy = body.privacy === 'nobody' ? 'nobody' : body.privacy === 'friends' ? 'friends' : 'everyone'; await kvSet(`social:${myId}`, myBox); return NextResponse.json({ ok: true, box: myBox }) }
if (action === 'ack_accepted') { myBox.acceptedFriends = []; await kvSet(`social:${myId}`, myBox); return NextResponse.json({ ok: true }) }
if (action === 'clear_invite') { myBox.duelInvite = null; await kvSet(`social:${myId}`, myBox); return NextResponse.json({ ok: true }) }
if (!targetId) return NextResponse.json({ ok: false }, { status: 400 })
const targetBox = norm(await kvGet<SocialBox>(`social:${targetId}`, emptyBox()))
if (action === 'invite') { targetBox.duelInvite = { fromId: myId, fromName: String(me.name || 'Друг'), fromAvatar: String(me.avatar || '⚔️'), fromCustomAvatar: me.customAvatar, code: String(body.code || '').trim(), at: Date.now() }; await kvSet(`social:${targetId}`, targetBox); return NextResponse.json({ ok: true }) }
if (action === 'request') {
if (targetBox.privacy === 'nobody') return NextResponse.json({ ok: false, error: 'Игрок закрыл приём заявок в друзья' }, { status: 403 })
if (!targetBox.incoming.some((x) => x.fromId === myId)) {
targetBox.removedIds = targetBox.removedIds.filter((x) => x !== myId); myBox.removedIds = myBox.removedIds.filter((x) => x !== targetId)
targetBox.incoming.unshift({ fromId: myId, fromName: String(me.name || 'Игрок'), fromAvatar: String(me.avatar || '🤴'), fromCustomAvatar: me.customAvatar, rating: Number(me.trophies || 800), at: Date.now() })
await kvSet(`social:${myId}`, myBox); await kvSet(`social:${targetId}`, targetBox)
}
return NextResponse.json({ ok: true })
}
if (action === 'accept') {
const reqItem = myBox.incoming.find((x) => x.fromId === targetId)
myBox.incoming = myBox.incoming.filter((x) => x.fromId !== targetId)
myBox.removedIds = myBox.removedIds.filter((x) => x !== targetId)
targetBox.removedIds = targetBox.removedIds.filter((x) => x !== myId)
if (!myBox.friends.includes(targetId)) myBox.friends.push(targetId)
if (!targetBox.friends.includes(myId)) targetBox.friends.push(myId)
if (reqItem && !myBox.acceptedFriends.some((f) => f.id === targetId)) myBox.acceptedFriends.unshift({ id: targetId, name: reqItem.fromName, avatar: reqItem.fromAvatar, customAvatar: reqItem.fromCustomAvatar, rating: reqItem.rating })
if (!targetBox.acceptedFriends.some((f) => f.id === myId)) targetBox.acceptedFriends.unshift({ id: myId, name: String(me.name || 'Игрок'), avatar: String(me.avatar || '🤴'), customAvatar: me.customAvatar, rating: Number(me.trophies || 800) })
await kvSet(`social:${myId}`, myBox); await kvSet(`social:${targetId}`, targetBox)
return NextResponse.json({ ok: true, box: myBox })
}
if (action === 'decline') { myBox.incoming = myBox.incoming.filter((x) => x.fromId !== targetId); await kvSet(`social:${myId}`, myBox); return NextResponse.json({ ok: true, box: myBox }) }
if (action === 'remove') {
myBox.acceptedFriends = myBox.acceptedFriends.filter((f) => f.id !== targetId)
targetBox.acceptedFriends = targetBox.acceptedFriends.filter((f) => f.id !== myId)
myBox.friends = myBox.friends.filter((x) => x !== targetId)
targetBox.friends = targetBox.friends.filter((x) => x !== myId)
if (!myBox.removedIds.includes(targetId)) myBox.removedIds.push(targetId)
if (!targetBox.removedIds.includes(myId)) targetBox.removedIds.push(myId)
await kvSet(`social:${myId}`, myBox); await kvSet(`social:${targetId}`, targetBox)
return NextResponse.json({ ok: true, box: myBox })
}
if (action === 'dm') {
const text = String(body?.text || '').trim().slice(0, 240)
if (!text) return NextResponse.json({ ok: false }, { status: 400 })
const isFriend = targetBox.friends.includes(myId) || targetBox.acceptedFriends.some((f) => f.id === myId)
if (targetBox.privacy === 'nobody' || (targetBox.privacy === 'friends' && !isFriend)) return NextResponse.json({ ok: false, error: 'Настройки приватности игрока запрещают личные сообщения' }, { status: 403 })
const key = dmKey(myId, targetId)
const msgs = await kvGet<{ id: string; from: string; text: string; at: number }[]>(key, [])
msgs.push({ id: `${Date.now()}-${Math.random()}`, from: myId, text, at: Date.now() })
await kvSet(key, msgs.slice(-80))
if (!targetBox.unreadFrom.includes(myId)) { targetBox.unreadFrom.push(myId); await kvSet(`social:${targetId}`, targetBox) }
return NextResponse.json({ ok: true, msgs: msgs.slice(-80) })
}
return NextResponse.json({ ok: false }, { status: 400 })
}
