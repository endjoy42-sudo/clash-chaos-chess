import { NextResponse } from 'next/server'
import { requireTg } from '@/lib/chaos/tg-auth'

const mem = (globalThis as unknown as { __cccProfiles?: Map<string, unknown> }).__cccProfiles ?? new Map<string, unknown>()
;(globalThis as unknown as { __cccProfiles?: Map<string, unknown> }).__cccProfiles = mem

async function kvGet(key: string) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return mem.get(key) ?? null
  try {
    const r = await fetch(`${url}/get/${encodeURIComponent(key)}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
    const j = await r.json()
    return j.result ? JSON.parse(j.result) : null
  } catch {
    return mem.get(key) ?? null
  }
}

async function kvSet(key: string, val: unknown) {
  mem.set(key, val)
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return
  try {
    await fetch(`${url}/set/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(val),
    })
  } catch {}
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = (searchParams.get('id') || '').trim().toUpperCase()
  if (!id) return NextResponse.json({ error: 'Укажите ID' }, { status: 400 })
  const profile = (await kvGet(`profile:${id}`)) as any
  if (!profile) return NextResponse.json({ found: false, error: 'Not found' }, { status: 404 })
  return NextResponse.json(
    { found: true, profile, ...(typeof profile === 'object' ? profile : {}) },
    { status: 200, headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
  )
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    if (body?.action === 'set_role_tag') {
      const adminId = String(body.adminId || '').trim().toUpperCase()
      const secret = String(body.secret || '')
      const targetId = String(body.targetId || '').trim().toUpperCase()
      const roleTag = body.roleTag
      if (!adminId || !targetId) return NextResponse.json({ ok: false }, { status: 400 })

      let isAuthorized = secret === 'CHAOS_CREATOR_777'
      if (!isAuthorized) {
        const adminProfile = (await kvGet(`profile:${adminId}`)) as any
        if (adminProfile?.roleTag?.text === 'СОЗДАТЕЛЬ') {
          isAuthorized = true
        }
      }
      if (!isAuthorized) {
        return NextResponse.json({ ok: false }, { status: 403 })
      }

      const targetProfile = (await kvGet(`profile:${targetId}`)) as any || {
        playerId: targetId,
        name: 'Игрок',
        joinedAt: new Date().toLocaleDateString('ru-RU'),
        avatar: '🤴',
        trophies: 0,
        ratings: { bullet: 800, blitz: 800, rapid: 800, chaos: 800 },
        wins: 0,
        losses: 0,
        streak: 0,
        friends: [],
        history: [],
      }
      targetProfile.roleTag = roleTag || null
      await kvSet(`profile:${targetId}`, targetProfile)
      return NextResponse.json({ ok: true })
    }

    const id = String(body?.playerId || '').trim().toUpperCase()
    if (!id) return NextResponse.json({ ok: false }, { status: 400 })
    const guard = await requireTg(req, id)
    if (guard) return guard
    const existing = (await kvGet(`profile:${id}`)) as any || {}
    const clean = {
      playerId: id,
      name: String(body.name || existing.name || 'Игрок').slice(0, 24),
      bio: String(body.bio !== undefined ? body.bio : (existing.bio || '')).slice(0, 60),
      joinedAt: String(body.joinedAt || existing.joinedAt || ''),
      avatar: String(body.avatar || existing.avatar || '🤴'),
      customAvatar: body.customAvatar !== undefined ? (body.customAvatar ? String(body.customAvatar).slice(0, 120000) : undefined) : existing.customAvatar,
      customBanner: body.customBanner !== undefined ? (body.customBanner ? String(body.customBanner).slice(0, 220000) : undefined) : existing.customBanner,
      trophies: Number(body.trophies !== undefined ? body.trophies : (existing.trophies || 0)),
      ratings: body.ratings || existing.ratings || { bullet: 800, blitz: 800, rapid: 800, chaos: 800 },
      wins: Number(body.wins !== undefined ? body.wins : (existing.wins || 0)),
      losses: Number(body.losses !== undefined ? body.losses : (existing.losses || 0)),
      streak: Number(body.streak !== undefined ? body.streak : (existing.streak || 0)),
      friends: body.friends || existing.friends || [],
      history: body.history || existing.history || [],
      roleTag: existing.roleTag !== undefined && existing.roleTag !== null ? existing.roleTag : (body.roleTag || null),
    }
    await kvSet(`profile:${id}`, clean)
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
