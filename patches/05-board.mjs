import { P } from './_p.mjs'
P('components/game/chess-board.tsx', [
["myColor?: Color\npremove?: Premove | null",
"myColor?: Color\nautoQueen?: boolean\npremove?: Premove | null"],
["myColor = 'w',\npremove = null,",
"myColor = 'w',\nautoQueen = false,\npremove = null,"],
["if (cands.some((m) => m.promotion) || (isPromotionMove(state, from, to) && cands.length > 1)) {\nsetPromo({ from, to })\n} else {",
"if (autoQueen && cands.some((m) => m.promotion)) {\nonMove(cands.find((m) => m.promotion === 'q') ?? cands[0])\n} else if (cands.some((m) => m.promotion) || (isPromotionMove(state, from, to) && cands.length > 1)) {\nsetPromo({ from, to })\n} else {"],
])
P('components/game/game-sidebar.tsx', [
["const drawIn = state.drawIn[state.turn]", "const drawIn = state.drawIn[viewColor]"],
["aria-label={`Рука: ${COLOR_NAME[state.turn]}`}", "aria-label={`Рука: ${COLOR_NAME[viewColor]}`}"],
["Карты — {COLOR_NAME[state.turn]}", "Карты — {COLOR_NAME[viewColor]}"],
])
P('components/game/review-dialog.tsx', [
["const mover: Color = entry.text.startsWith('Чёрные') ? 'b' : entry.text.startsWith('Белые') ? 'w' : turnGuess",
"const mover: Color = entry.color ?? turnGuess"],
["return { ply: idx + 1, text: entry.text,", "return { ply: idx + 1, mover, text: entry.text,"],
[/const wAcc = Math\.min\(99[\s\S]*?const bAcc = Math\.min\(98[^\n]*\n/,
`const accOf = (c: Color) => { const a = steps.filter((g) => g.mover === c); return a.length ? Math.round(a.reduce((t, g) => t + g.accuracyPct, 0) / a.length) : 100 }
const wAcc = accOf('w')
const bAcc = accOf('b')
`],
])
