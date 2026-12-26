'use client'
import { useEffect } from 'react'
type Insets = { top: number; bottom: number; left: number; right: number }
type Tg = { initData?: string; ready?: () => void; expand?: () => void; requestFullscreen?: () => void; disableVerticalSwipes?: () => void; setHeaderColor?: (c: string) => void; setBackgroundColor?: (c: string) => void; safeAreaInset?: Insets; contentSafeAreaInset?: Insets; onEvent?: (e: string, cb: () => void) => void; offEvent?: (e: string, cb: () => void) => void; BackButton?: { show: () => void; hide: () => void; onClick: (cb: () => void) => void; offClick: (cb: () => void) => void } }
export function TmaProvider() {
useEffect(() => {
const tg = (window as unknown as { Telegram?: { WebApp?: Tg } }).Telegram?.WebApp
const orig = window.fetch.bind(window)
window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
if (url.startsWith('/api/') && tg?.initData) { const h = new Headers(init?.headers); h.set('X-TG-Init-Data', tg.initData); return orig(input, { ...init, headers: h }) }
return orig(input, init)
}) as typeof window.fetch
if (!tg) return
const z: Insets = { top: 0, bottom: 0, left: 0, right: 0 }
const apply = () => {
const sa = tg.safeAreaInset ?? z, ca = tg.contentSafeAreaInset ?? z, r = document.documentElement.style
r.setProperty('--tg-top', `${sa.top + ca.top}px`); r.setProperty('--tg-bottom', `${sa.bottom + ca.bottom}px`)
r.setProperty('--tg-safe-area-inset-top', `${sa.top}px`); r.setProperty('--tg-safe-area-inset-bottom', `${sa.bottom}px`)
r.setProperty('--tg-content-safe-area-inset-top', `${ca.top}px`); r.setProperty('--tg-content-safe-area-inset-bottom', `${ca.bottom}px`)
}
try { tg.ready?.(); tg.expand?.(); tg.requestFullscreen?.(); tg.disableVerticalSwipes?.(); tg.setHeaderColor?.('#211f1c'); tg.setBackgroundColor?.('#302e2b') } catch {}
apply()
const evs = ['safeAreaChanged', 'contentSafeAreaChanged', 'viewportChanged', 'fullscreenChanged']
evs.forEach((e) => tg.onEvent?.(e, apply))
const back = () => window.dispatchEvent(new Event('ccc-back'))
tg.BackButton?.onClick(back)
const mode = (e: Event) => { const m = (e as CustomEvent).detail; if (m && m !== 'lobby') tg.BackButton?.show(); else tg.BackButton?.hide() }
window.addEventListener('ccc-mode', mode)
return () => { evs.forEach((e) => tg.offEvent?.(e, apply)); tg.BackButton?.offClick(back); window.removeEventListener('ccc-mode', mode); window.fetch = orig }
}, [])
return null
}
