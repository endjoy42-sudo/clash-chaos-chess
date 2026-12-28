import { createHash } from 'node:crypto'
import { NextResponse } from 'next/server'
import { requireTg } from '@/lib/chaos/tg-auth'

const mem = (globalThis as unknown as { __cccProfiles?: Map<string, unknown> }).__cccProfiles ?? new Map<string, unknown>()
;(globalThis as unknown as { __cccProfiles?: Map<string, unknown> }).__cccProfiles = mem
const hashPwd = (p: string) => createHash('sha256').update(`ccc_salt_${p.trim()}`).digest('hex')

async function kvGet(key: string) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return mem.get(key) ?? null
  try {
    const r = await fetch(`${url}/get/${encodeURIComponent(key)}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
    const j = await r.json()
    return j.result ? JSON.parse(j.result) : null
  } catch { return mem.get(key) ?? null }
}

async function kvSet(key: string, val: unknown) {
  mem.set(key, val)
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return
  try {
    await fetch(`${url}/set/${encodeURIComponent(key)}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(val) })
  } catch {}
}

export async function GET(req: Request) {
  const id = (new URL(req.url).searchParams.get('id') || '').trim().toUpperCase()
  if (!id) return NextResponse.json({ error: 'Укажите ID' }, { status: 400 })
  const raw = (await kvGet(`profile:${id}`)) as any
  if (!raw) return NextResponse.json({ found: false, error: 'Not found' }, { status: 404 })
  const { passwordHash, ...safeProfile } = raw
  safeProfile.hasPassword = Boolean(passwordHash)
  return NextResponse.json({ found: true, profile: safeProfile, ...safeProfile }, { status: 200, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    if (body?.action === 'login') {
      const provider = String(body.provider || '').trim().toLowerCase()
      const handle = String(body.handle || '').trim()
      const password = String(body.password || '').trim()
      if (!handle || !password) return NextResponse.json({ ok: false, error: 'Введите данные и пароль' }, { status: 400 })
      const targetId = provider === 'direct_id' ? handle.toUpperCase() : ((await kvGet(`link:${provider}:${handle.toLowerCase()}`)) as string | null)
      if (!targetId) return NextResponse.json({ ok: false, error: 'Аккаунт не найден' }, { status: 404 })
      const prof = (await kvGet(`profile:${targetId}`)) as any
      if (!prof) return NextResponse.json({ ok: false, error: 'Профиль не найден' }, { status: 404 })
      if (!prof.passwordHash) return NextResponse.json({ ok: false, error: 'Для аккаунта не задан пароль (задайте его в настройках там, где открыт аккаунт)' }, { status: 403 })
      if (prof.passwordHash !== hashPwd(password)) return NextResponse.json({ ok: false, error: 'Неверный пароль!' }, { status: 401 })
      const { passwordHash, ...safeProf } = prof
      safeProf.hasPassword = true
      return NextResponse.json({ ok: true, profile: safeProf })
    }
    if (body?.action === 'set_password') {
      const playerId = String(body.playerId || '').trim().toUpperCase()
      const password = String(body.password || '').trim()
      if (!playerId || password.length < 4) return NextResponse.json({ ok: false, error: 'Минимум 4 символа' }, { status: 400 })
      const prof = ((await kvGet(`profile:${playerId}`)) as any) || { playerId }
      prof.passwordHash = hashPwd(password)
      await kvSet(`profile:${playerId}`, prof)
      return NextResponse.json({ ok: true })
    }
    if (body?.action === 'link_account') {
      const playerId = String(body.playerId || '').trim().toUpperCase()
      const provider = String(body.provider || '').trim().toLowerCase()
      const handle = String(body.handle || '').trim()
      const password = String(body.password || '').trim()
      if (!playerId || !provider || !handle) return NextResponse.json({ ok: false, error: 'Заполните данные' }, { status: 400 })
      const prof = ((await kvGet(`profile:${playerId}`)) as any) || { playerId }
      if (!prof.passwordHash && password.length < 4) return NextResponse.json({ ok: false, error: 'Придумайте пароль (мин. 4 символа)' }, { status: 400 })
      if (password.length >= 4) prof.passwordHash = hashPwd(password)
      prof.linkedAccounts = { ...(prof.linkedAccounts || {}), [provider]: handle }
      await kvSet(`profile:${playerId}`, prof)
      await kvSet(`link:${provider}:${handle.toLowerCase()}`, playerId)
      return NextResponse.json({ ok: true, linkedAccounts: prof.linkedAccounts, hasPassword: true })
    }
    if (body?.action === 'unlink_account') {
      const playerId = String(body.playerId || '').trim().toUpperCase()
      const provider = String(body.provider || '').trim().toLowerCase()
      const prof = ((await kvGet(`profile:${playerId}`)) as any) || { playerId }
      const old = String(prof.linkedAccounts?.[provider] || '').trim().toLowerCase()
      if (prof.linkedAccounts) delete prof.linkedAccounts[provider]
      await kvSet(`profile:${playerId}`, prof)
      if (old) await kvSet(`link:${provider}:${old}`, null)
      return NextResponse.json({ ok: true, linkedAccounts: prof.linkedAccounts || {} })
    }
    if (body?.action === 'set_role_tag') {
      const adminId = String(body.adminId || '').trim().toUpperCase()
      const targetId = String(body.targetId || '').trim().toUpperCase()
      const adminProfile = (await kvGet(`profile:${adminId}`)) as any
      if (body.secret !== 'CHAOS_CREATOR_777' && adminProfile?.roleTag?.text !== 'СОЗДАТЕЛЬ') return NextResponse.json({ ok: false }, { status: 403 })
      const targetProfile = ((await kvGet(`profile:${targetId}`)) as any) || { playerId: targetId, name: 'Игрок', joinedAt: new Date().toLocaleDateString('ru-RU'), avatar: '🤴', trophies: 0, ratings: { bullet: 800, blitz: 800, rapid: 800, chaos: 800 }, wins: 0, losses: 0, streak: 0, friends: [], history: [] }
      targetProfile.roleTag = body.roleTag || null
      await kvSet(`profile:${targetId}`, targetProfile)
      return NextResponse.json({ ok: true })
    }
    const id = String(body?.playerId || '').trim().toUpperCase()
    if (!id) return NextResponse.json({ ok: false }, { status: 400 })
    const guard = await requireTg(req, id); if (guard) return guard
    const existing = ((await kvGet(`profile:${id}`)) as any) || {}
    await kvSet(`profile:${id}`, {
      ...existing, playerId: id, name: String(body.name || existing.name || 'Игрок').slice(0, 24),
      bio: String(body.bio !== undefined ? body.bio : existing.bio || '').slice(0, 60),
      joinedAt: String(body.joinedAt || existing.joinedAt || ''), avatar: String(body.avatar || existing.avatar || '🤴'),
      customAvatar: body.customAvatar !== undefined ? (body.customAvatar ? String(body.customAvatar).slice(0, 120000) : undefined) : existing.customAvatar,
      customBanner: body.customBanner !== undefined ? (body.customBanner ? String(body.customBanner).slice(0, 220000) : undefined) : existing.customBanner,
      trophies: Number(body.trophies !== undefined ? body.trophies : existing.trophies || 0),
      ratings: body.ratings || existing.ratings || { bullet: 800, blitz: 800, rapid: 800, chaos: 800 },
      wins: Number(body.wins !== undefined ? body.wins : existing.wins || 0),
      losses: Number(body.losses !== undefined ? body.losses : existing.losses || 0),
      streak: Number(body.streak !== undefined ? body.streak : existing.streak || 0),
      friends: body.friends || existing.friends || [], history: body.history || existing.history || [],
      linkedAccounts: body.linkedAccounts || existing.linkedAccounts || {},
      roleTag: existing.roleTag !== undefined && existing.roleTag !== null ? existing.roleTag : body.roleTag || null,
    })
    return NextResponse.json({ ok: true })
  } catch { return NextResponse.json({ ok: false }, { status: 500 }) }
}
