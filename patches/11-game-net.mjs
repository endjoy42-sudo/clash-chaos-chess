import { P } from './_p.mjs'
const G = 'components/game/chaos-game.tsx'
P(G, [
[/const duelRef = useRef<LiveDuel \| null>\(null\)\n/,
"const duelRef = useRef<LiveDuel | null>(null)\nconst myColorRef = useRef(myColor); myColorRef.current = myColor\nconst remoteOppRef = useRef(remoteOpp); remoteOppRef.current = remoteOpp\nconst clocksRef = useRef(clocks); clocksRef.current = clocks\nconst settingsRef = useRef(settings); settingsRef.current = settings\nconst matchSavedRef = useRef(false)\n"],
[/function initMatch\([^)]*\)\s*\{[\s\S]*?\n\}/,
`function initMatch(seed?: number, tcOverride?: GameSettings["timeControl"], classicOverride?: boolean) {
const activeTc = tcOverride ?? settingsRef.current.timeControl
const tc = TIME_CONTROLS.find((t) => t.id === activeTc)
const sec = tc ? tc.seconds : 0
clocksRef.current = { w: sec, b: sec }; setClocks(clocksRef.current)
setTimeoutWinner(null)
setManualResult(null); setChatMessages([]); setDrawOfferedByOpp(false); setDrawOfferSent(false); setRematchOffer(false); setRematchSent(false); setRematchDeclined(false)
setCoachHintSquares([]); setPremove(null)
matchSavedRef.current = false; framesRef.current = []
dispatch({ type: 'RESET', seed, classic: classicOverride ?? settingsRef.current.modeCategory !== 'chaos' })
}`],
[/useEffect\(\(\) => \{\nif \(mode === 'lobby' \|\| gameEnded \|\| settings\.timeControl === 'none'\) return[\s\S]*?\}, \[mode, gameEnded, settings\.timeControl, state\.turn\]\)/,
`useEffect(() => {
if (mode === 'lobby' || gameEnded || settings.timeControl === 'none') return
const interval = setInterval(() => {
const cur = clocksRef.current[state.turn]
if (cur <= 1) {
clocksRef.current = { ...clocksRef.current, [state.turn]: 0 }; setClocks(clocksRef.current)
setTimeoutWinner(state.turn === 'w' ? 'b' : 'w')
if (mode === 'p2p') duelRef.current?.send({ type: 'RESIGN', winner: state.turn === 'w' ? 'b' : 'w', reason: 'timeout' })
sound.playWin()
} else { clocksRef.current = { ...clocksRef.current, [state.turn]: cur - 1 }; setClocks(clocksRef.current) }
}, 1000)
return () => clearInterval(interval)
}, [mode, gameEnded, settings.timeControl, state.turn])`],
[/function sendChat\(text: string, isQuick = false\) \{[\s\S]*?\n\}/,
`function sendChat(text: string, isQuick = false) {
setChatMessages((prev) => [...prev, { id: String(Date.now()) + Math.random(), from: 'me', author: profile.name, text, isQuick }])
if (isQuick) { setPlayerEmote(text); sound.playCardSelect(); setTimeout(() => setPlayerEmote(null), 2200) }
if (mode === 'p2p') duelRef.current?.send(isQuick ? { type: 'EMOTE', text } : { type: 'CHAT', text, sender: profile.name })
}`],
])
