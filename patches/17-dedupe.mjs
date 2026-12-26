import { readFileSync as R, writeFileSync as W } from 'node:fs'
const f = 'components/game/chess-board.tsx'
let s = R(f, 'utf8')
s = s.replace(/autoQueen\?: boolean[ \t]*\n?/g, '')
s = s.replace(/autoQueen = false,[ \t]*\n?/g, '')
s = s.replace(/myColor\?: Color/, 'myColor?: Color\nautoQueen?: boolean')
s = s.replace(/myColor = 'w',/, "myColor = 'w',\nautoQueen = false,")
W(f, s)
const n1 = (s.match(/autoQueen\?: boolean/g) || []).length
const n2 = (s.match(/autoQueen = false,/g) || []).length
console.log(`✓ chess-board: interface=${n1} param=${n2} (ожидаем 1/1)`)
if (n1 !== 1 || n2 !== 1) process.exit(1)
