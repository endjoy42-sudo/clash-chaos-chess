import { P } from './_p.mjs'
P('lib/chaos/engine.ts', [
["if (target.type === 'p' && isActive(target.roninUntil, h) && 'nbrq'.includes(piece.type)) {",
"if (target.type === 'p' && isActive(target.roninUntil, h) && 'nbrq'.includes(piece.type) && buff !== 'inferno_dragon') {"],
["if (isActive(target.shieldUntil, h) && 'pnbk'.includes(piece.type)) {",
"if (isActive(target.shieldUntil, h) && 'pnbk'.includes(piece.type) && buff !== 'inferno_dragon') {"],
])
P('lib/chaos/effects.ts', [
["const spots = skeletonSquares(s, c).sort(() => Math.random() - 0.5).slice(0, 3)",
"const spots = skeletonSquares(s, c).sort((a, b) => ((a * 73 + s.nextId * 31) % 97) - ((b * 73 + s.nextId * 31) % 97)).slice(0, 3)"],
])
P('lib/chaos/reducer.ts', [
["| { type: 'RESET'; classic?: boolean }", "| { type: 'RESET'; classic?: boolean; seed?: number }"],
[/createInitialState\(\), classic: Boolean\(action\.classic\)/, "createInitialState(action.seed), classic: Boolean(action.classic)"],
["const flash = (s: GameState, text: string): GameState => ({ ...s, flash: { id: s.nextId, text }, nextId: s.nextId + 1 })",
"const flash = (s: GameState, text: string): GameState => ({ ...s, flash: { id: (s.flash?.id ?? 0) + 1, text } })"],
[/const s = cloneState\(state\)\ns\.halfMove = s\.turn === 'w' \? CHAOS_START/, "const s = cloneState(state)\ns.classic = false\ns.halfMove = s.turn === 'w' ? CHAOS_START"],
])
P('lib/chaos/settings.ts', [
["timeControl: TimeControlId\nsoundTheme", "timeControl: TimeControlId\nmodeCategory: 'chaos' | 'bullet' | 'blitz' | 'rapid'\nsoundTheme"],
["timeControl: 'none',\nsoundTheme", "timeControl: 'none',\nmodeCategory: 'chaos',\nsoundTheme"],
])
P('app/layout.tsx', [["24 карты", "31 карта"]])
