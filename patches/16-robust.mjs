import { P } from './_p.mjs'
import { readFileSync as R, writeFileSync as W } from 'node:fs'
P('components/game/chess-board.tsx', [
[/myColor\?: Color/, "myColor?: Color\nautoQueen?: boolean"],
[/myColor = 'w',/, "myColor = 'w',\nautoQueen = false,"],
[/if \(cands\.some\(\(m\) => m\.promotion\) \|\| \(isPromotionMove\(state, from, to\) && cands\.length > 1\)\) \{/,
"if (autoQueen && cands.some((m) => m.promotion)) {\nonMove(cands.find((m) => m.promotion === 'q') ?? cands[0])\n} else if (cands.some((m) => m.promotion) || (isPromotionMove(state, from, to) && cands.length > 1)) {"],
])
P('components/game/lobby-screen.tsx', [
[/onUpdateSettings\(\{\s*timeControl:\s*t\.tc\s*\}\)/, "onUpdateSettings({ timeControl: t.tc, modeCategory: m.id })"],
[/onUpdateSettings\(\{\s*timeControl:\s*'1m'\s*\}\)/, "onUpdateSettings({ timeControl: '1m', modeCategory: 'bullet' })"],
[/onUpdateSettings\(\{\s*timeControl:\s*'3m'\s*\}\)/, "onUpdateSettings({ timeControl: '3m', modeCategory: 'blitz' })"],
[/onUpdateSettings\(\{\s*timeControl:\s*'10m'\s*\}\)/, "onUpdateSettings({ timeControl: '10m', modeCategory: 'rapid' })"],
[/onUpdateSettings\(\{\s*timeControl:\s*'none'\s*\}\)/, "onUpdateSettings({ timeControl: 'none', modeCategory: 'chaos' })"],
[/Ожидаем друга\.\.\./, 'Код комнаты: <strong className="font-mono text-base tracking-widest text-emerald-300">{hostingCode}</strong>'],
])
let L = R('components/game/lobby-screen.tsx', 'utf8')
if (!L.includes('Код комнаты:')) {
L = L.replace('{joinError &&', '{hostingCode && <div className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2 text-xs">Код комнаты: <strong className="font-mono text-base tracking-widest text-emerald-300">{hostingCode}</strong></div>}\n{joinError &&')
W('components/game/lobby-screen.tsx', L)
}
console.log('✓ robust done')
