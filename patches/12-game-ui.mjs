import { P } from './_p.mjs'
const G = 'components/game/chaos-game.tsx'
P(G, [
[/function onNetMsg\(m: NetMsg\) \{[\s\S]*?\n\}/,
`function onNetMsg(m: NetMsg) {
if (m.type === 'HELLO') { setRemoteOpp(m.user); const cfg = m.matchCfg
if (cfg) { updateSettings({ timeControl: cfg.timeControl, modeCategory: (cfg.category ?? 'chaos') as GameSettings['modeCategory'] }); initMatch(cfg.seed, cfg.timeControl, (cfg.category ?? 'chaos') !== 'chaos') } }
else if (m.type === 'MOVE') { sound.playMove(); haptic('light'); dispatch({ type: 'MOVE', move: m.move }) }
else if (m.type === 'CARD') { dispatch({ type: 'START_CARD', uid: m.uid }); m.targets.forEach((sq) => dispatch({ type: 'CARD_TARGET', sq })); dispatch({ type: 'CARD_CONFIRM', option: m.option }) }
else if (m.type === 'SKIP_BONUS') dispatch({ type: 'SKIP_BONUS' })
else if (m.type === 'EMOTE') { setPlayerEmote(m.text); setChatMessages((p) => [...p, { id: String(Date.now()) + Math.random(), from: 'opp', author: remoteOppRef.current?.name || 'Соперник', text: m.text }]); sound.playCardSelect(); setTimeout(() => setPlayerEmote(null), 2200) }
else if (m.type === 'CHAT') { setChatMessages((p) => [...p, { id: String(Date.now()) + Math.random(), from: 'opp', author: m.sender || 'Соперник', text: m.text }]); sound.playCardSelect() }
else if (m.type === 'RESIGN') { sound.playWin(); setManualResult({ winner: m.winner, reason: m.reason === 'timeout' ? 'Время вышло!' : 'Соперник сдался' }) }
else if (m.type === 'DRAW_OFFER') { setDrawOfferedByOpp(true); sound.playCardSelect() }
else if (m.type === 'DRAW_DECLINE') { setDrawOfferSent(false); setPlayerEmote('Ничья отклонена'); setTimeout(() => setPlayerEmote(null), 2000) }
else if (m.type === 'DRAW') { sound.playWin(); setDrawOfferedByOpp(false); setDrawOfferSent(false); setManualResult({ winner: null, reason: 'Ничья по соглашению' }) }
if (m.type === 'REMATCH_OFFER') { setRematchOffer(true); setRematchDeclined(false) }
if (m.type === 'REMATCH_ACCEPT') { const nc = myColorRef.current === 'w' ? 'b' : 'w'; setMyColor(nc); setFlipped(nc === 'b'); initMatch(m.seed); sound.playChaosOpen() }
if (m.type === 'REMATCH_DECLINE') { setRematchSent(false); setRematchDeclined(true) }
}`],
[/onHostRoom=\{\(\) => \{[\s\S]*?\}\}\n\}/,
`onHostRoom={() => {
setJoinError(null); duelRef.current?.close(); const d = new LiveDuel(); duelRef.current = d
d.host((code) => setHostingCode(code), () => { setHostingCode(null); setCoachMode(false); setMyColor('w'); setFlipped(false); setMode('p2p'); const roomSeed = Math.floor(Math.random() * 1e9); initMatch(roomSeed, settingsRef.current.timeControl); d.send({ type: 'HELLO', user: { playerId: profile.playerId, name: profile.name, avatar: profile.avatar, customAvatar: profile.customAvatar, trophies: profile.trophies }, matchCfg: { seed: roomSeed, timeControl: settingsRef.current.timeControl, category: settingsRef.current.modeCategory } }); sound.playChaosOpen() }, onNetMsg, backToMenu)
}}`],
[/onJoinRoom=\{\(code\) => \{[\s\S]*?\}\}\n\}/,
`onJoinRoom={(code) => {
setJoinError(null); duelRef.current?.close(); const d = new LiveDuel(); duelRef.current = d
d.join(code, () => { setCoachMode(false); setMyColor('b'); setFlipped(true); setMode('p2p'); d.send({ type: 'HELLO', user: { playerId: profile.playerId, name: profile.name, avatar: profile.avatar, customAvatar: profile.customAvatar, trophies: profile.trophies } }); sound.playChaosOpen() }, onNetMsg, (err) => setJoinError(err), () => { setJoinError('Соперник отключился'); backToMenu() })
}}`],
["import { getLiveCoachAdvice } from '@/lib/chaos/coach'", "import { getLiveCoachAdvice, isRealActionLog } from '@/lib/chaos/coach'"],
[/const checkSq = [^\n]*\n/, (m) => m + "const coachTip = useMemo(() => (coachMode && !gameEnded ? getLiveCoachAdvice(state) : null), [coachMode, gameEnded, state])\n"],
[/\{coachMode && !gameEnded && \(\(\) => \{\s*const tip = getLiveCoachAdvice\(state\)/, "{coachTip && (() => {\nconst tip = coachTip"],
[/if \(state\.log\.length > prev\.log\.length\) \{[\s\S]*?\}\n\}\nprevStateRef/,
"if (state.log.length > prev.log.length) {\nfor (const e of state.log.slice(prev.log.length)) {\nif (isRealActionLog(e.text)) framesRef.current.push({ board: state.board.map((p) => (p ? { ...p } : null)), lastMove: state.lastMove, logText: e.text })\n}\n}\nprevStateRef"],
[/onClick=\{\(\) => \{ sound\.playWin\(\); const w = myColor === 'w' \? 'b' : 'w'; setManualResult\(\{ winner: w, reason: 'Сдача' \}\);[\s\S]*?\}\}/,
"onClick={() => { if (!window.confirm('Сдаться и завершить партию?')) return; sound.playCapture(); const w = myColor === 'w' ? 'b' : 'w'; setManualResult({ winner: w, reason: 'Сдача' }); if (mode === 'p2p') duelRef.current?.send({ type: 'RESIGN', winner: w, reason: 'resign' }) }}"],
["detectOpening(state.log.map((l) => l.text))", "detectOpening(state.log.filter((l) => l.tone === 'move').map((l) => l.text))"],
["myColor={myColor}\npremove={premove}", "myColor={myColor}\nautoQueen={settings.autoQueen}\npremove={premove}"],
["const updateProfile =", "useEffect(() => { window.dispatchEvent(new CustomEvent('ccc-mode', { detail: mode })) }, [mode])\nuseEffect(() => { const h = () => backToMenu(); window.addEventListener('ccc-back', h); return () => window.removeEventListener('ccc-back', h) }, [])\nconst updateProfile ="],
])
