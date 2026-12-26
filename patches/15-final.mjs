import { P } from './_p.mjs'
P('components/game/chess-board.tsx', [
["myColor?: Color\npremove?: Premove | null", "myColor?: Color\nautoQueen?: boolean\npremove?: Premove | null"],
["myColor = 'w',\npremove = null,", "myColor = 'w',\nautoQueen = false,\npremove = null,"],
["if (cands.some((m) => m.promotion) || (isPromotionMove(state, from, to) && cands.length > 1)) {\nsetPromo({ from, to })\n} else {",
"if (autoQueen && cands.some((m) => m.promotion)) {\nonMove(cands.find((m) => m.promotion === 'q') ?? cands[0])\n} else if (cands.some((m) => m.promotion) || (isPromotionMove(state, from, to) && cands.length > 1)) {\nsetPromo({ from, to })\n} else {"],
])
P('components/game/lobby-screen.tsx', [
['{hostingCode && <p className="flex items-center justify-between rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2 text-xs"><span>Ожидаем друга...</span><Button size="sm" variant="ghost" className="h-7 text-xs" onClick={onCancelRoom}>Отмена</Button></p>}',
'{hostingCode && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2 text-xs"><span>Код комнаты: <strong className="font-mono text-base tracking-widest text-emerald-300">{hostingCode}</strong></span><span className="flex gap-1.5"><Button size="sm" className="h-7 text-xs" onClick={() => copyText(hostingCode)}>Копировать</Button><Button size="sm" variant="ghost" className="h-7 text-xs" onClick={onCancelRoom}>Отмена</Button></span></div>}'],
["onUpdateSettings({ timeControl: t.tc })", "onUpdateSettings({ timeControl: t.tc, modeCategory: m.id })"],
["onUpdateSettings({ timeControl: '1m' })", "onUpdateSettings({ timeControl: '1m', modeCategory: 'bullet' })"],
["onUpdateSettings({ timeControl: '3m' })", "onUpdateSettings({ timeControl: '3m', modeCategory: 'blitz' })"],
["onUpdateSettings({ timeControl: '10m' })", "onUpdateSettings({ timeControl: '10m', modeCategory: 'rapid' })"],
["onUpdateSettings({ timeControl: 'none' })", "onUpdateSettings({ timeControl: 'none', modeCategory: 'chaos' })"],
])
P('components/game/friends-tab.tsx', [
["import { cn } from '@/lib/utils'", "import { copyText } from '@/lib/chaos/clipboard'\nimport { cn } from '@/lib/utils'"],
["navigator.clipboard?.writeText(profile.playerId); setCopied(true); setTimeout(() => setCopied(false), 1500)",
"copyText(profile.playerId).then((ok) => { setCopied(ok); setTimeout(() => setCopied(false), 1500) })"],
])
P('components/game/support-modal.tsx', [
["onSubmit={(e) => { e.preventDefault(); if (!msg.trim()) return; setSent(true); setMsg('') }}",
"onSubmit={async (e) => { e.preventDefault(); if (!msg.trim()) return; try { const r = await fetch('/api/support', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: msg.trim() }) }); if (r.ok) { setSent(true); setMsg('') } } catch {} }}"],
])
