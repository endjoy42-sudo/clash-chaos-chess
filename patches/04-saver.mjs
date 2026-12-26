import { P } from './_p.mjs'
P('components/game/chaos-game.tsx', [
["useEffect(() => {\nif (!premove || locked",
`useEffect(() => {
if (mode === 'lobby' || !gameEnded || state.result || matchSavedRef.current) return
matchSavedRef.current = true
const winner = timeoutWinner ?? manualResult?.winner ?? null
const iWon = winner === myColor, iLost = winner !== null && winner !== myColor, delta = iWon ? 28 : iLost ? -18 : 0
setProfile((p) => {
const tcKey = settings.timeControl === '1m' ? 'bullet' : settings.timeControl === '3m' ? 'blitz' : settings.timeControl === '10m' ? 'rapid' : 'chaos'
const match: SavedMatch = { id: String(Date.now()), date: new Date().toLocaleDateString('ru-RU'), mode: mode === 'p2p' || mode === 'online' ? 'online' : mode === 'bot' ? 'bot' : 'local', timeControl: settings.timeControl, opponent: remoteOpp?.name ?? (mode === 'bot' ? selectedBot.name : 'Локальный игрок'), winner: iWon ? 'w' : iLost ? 'b' : 'draw', trophyDelta: delta, log: state.log, frames: [...framesRef.current] }
const next: PlayerProfile = { ...p, trophies: Math.max(0, p.trophies + delta), ratings: { ...p.ratings, [tcKey]: Math.max(100, (p.ratings?.[tcKey] ?? 800) + delta) }, wins: p.wins + (iWon ? 1 : 0), losses: p.losses + (iLost ? 1 : 0), streak: iWon ? p.streak + 1 : 0, history: [match, ...p.history].slice(0, 20) }
saveProfile(next); return next
})
}, [gameEnded, mode, state, myColor, settings.timeControl, timeoutWinner, manualResult, remoteOpp, selectedBot])
useEffect(() => {
if (!premove || locked`],
])
P('lib/chaos/coach.ts', [
[/export function isRealActionLog\(text: string\): boolean \{[\s\S]*?\n\}/,
`export function isRealActionLog(text: string): boolean {
return /^(Кр|[КСЛФ])?[a-h][1-8](→|×)[a-h][1-8]/.test(text)
}`],
])
