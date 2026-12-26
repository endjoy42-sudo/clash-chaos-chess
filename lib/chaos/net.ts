import type { TimeControlId } from './settings'
import type { Color, GameMove, GameState } from './types'
export interface NetUser { playerId: string; name: string; avatar: string; customAvatar?: string; trophies: number }
export type NetMsg =
| { type: 'HELLO'; user: NetUser; matchCfg?: { seed: number; timeControl: TimeControlId; category?: string } }
| { type: 'MOVE'; move: GameMove }
| { type: 'CARD'; uid: string; targets: number[]; option?: string }
| { type: 'SKIP_BONUS' }
| { type: 'RESIGN'; winner: Color; reason?: 'resign' | 'timeout' }
| { type: 'DRAW_OFFER' } | { type: 'DRAW_DECLINE' } | { type: 'DRAW' }
| { type: 'REMATCH_OFFER' } | { type: 'REMATCH_ACCEPT'; seed: number } | { type: 'REMATCH_DECLINE' }
| { type: 'EMOTE'; text: string }
| { type: 'CHAT'; text: string; sender: string }
| { type: 'PING' }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
export class LiveDuel {
private code = ''; private role: 'host' | 'guest' = 'host'; private after = 0
private closed = false; private ready = false; private outSeq = 0; private queue: { seq: number; msg: NetMsg }[] = []; private sending = false
private hb: ReturnType<typeof setInterval> | null = null
private onMsg: (m: NetMsg) => void = () => {}; private onReady: () => void = () => {}; private onGone: () => void = () => {}
private async api(url: string, body?: unknown) {
const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' })
if (!r.ok) throw new Error(String(r.status)); return r.json()
}
async host(onCode: (c: string) => void, onConnected: () => void, onMsg: (m: NetMsg) => void, onClose: () => void) {
this.role = 'host'; this.onMsg = onMsg; this.onReady = onConnected; this.onGone = onClose
const code = String(Math.floor(100000 + Math.random() * 900000))
try { await this.api('/api/duel', { action: 'host', code }) } catch { onClose(); return }
if (this.closed) return
this.code = code; onCode(code); void this.poll(true)
}
async join(code: string, onConnected: () => void, onMsg: (m: NetMsg) => void, onError: (e: string) => void, onGone?: () => void) {
const clean = code.trim().replace(/\D/g, '')
if (clean.length !== 6) return onError('Введите 6-значный код комнаты')
this.role = 'guest'; this.onMsg = onMsg; this.onReady = onConnected
this.onGone = onGone ?? (() => onError('Соперник отключился'))
try { await this.api('/api/duel', { action: 'join', code: clean }) } catch { return onError('Комната не найдена или уже закрыта.') }
if (this.closed) return
this.code = clean; this.fireReady(); void this.poll(false)
}
private fireReady() { if (this.ready || this.closed) return; this.ready = true; this.hb = setInterval(() => this.send({ type: 'PING' }), 5000); this.onReady() }
private async poll(waitGuest: boolean) {
let fails = 0
while (!this.closed) {
try {
const j = await this.api(`/api/duel?code=${this.code}&role=${this.role}&after=${this.after}`)
fails = 0
if (waitGuest && j.guestJoined) { waitGuest = false; this.fireReady() }
for (const m of j.msgs ?? []) { this.after = Math.max(this.after, m.seq); const p = m.payload; if (p?.type && p.type !== 'PING') this.onMsg(p) }
if (false && (j.idle ?? 0) > 22000) { this.closed = true; this.onGone(); return }
} catch { if (++fails >= 25) { this.closed = true; this.onGone(); return } await sleep(120) }
await sleep(120)
}
}
send(msg: NetMsg) { if (this.closed) return; this.queue.push({ seq: ++this.outSeq, msg }); void this.flush() }
private async flush() {
if (this.sending) return; this.sending = true
while (this.queue.length && !this.closed) {
const item = this.queue[0]
try { await this.api('/api/duel', { action: 'send', code: this.code, role: this.role, seq: item.seq, msg: item.msg }); this.queue.shift() } catch { await sleep(120) }
}
this.sending = false
}
close() { this.closed = true; if (this.hb) clearInterval(this.hb) }
}
