import { P } from './_p.mjs'
const f = 'components/game/chaos-game.tsx'
P(f, [
["import { getLiveCoachAdvice } from '@/lib/chaos/coach'",
"import { getLiveCoachAdvice, isRealActionLog } from '@/lib/chaos/coach'"],
["const updateProfile =",
"useEffect(() => { window.dispatchEvent(new CustomEvent('ccc-mode', { detail: mode })) }, [mode])\nuseEffect(() => { const h = () => backToMenu(); window.addEventListener('ccc-back', h); return () => window.removeEventListener('ccc-back', h) }, [])\nconst updateProfile ="],
["const checkSq = checked ? findKing(state.board, state.turn) : null",
"const checkSq = checked ? findKing(state.board, state.turn) : null\nconst coachTip = useMemo(() => (coachMode && !gameEnded ? getLiveCoachAdvice(state) : null), [coachMode, gameEnded, state])"],
[/\{coachMode && !gameEnded && \(\(\) => \{\nconst tip = getLiveCoachAdvice\(state\)/,
"{coachTip && (() => {\nconst tip = coachTip"],
["onClick={() => { sound.playWin(); const w = myColor === 'w' ? 'b' : 'w'; setManualResult({ winner: w, reason: 'Сдача' });",
"onClick={() => { if (!window.confirm('Сдаться и завершить партию?')) return; sound.playCapture(); const w = myColor === 'w' ? 'b' : 'w'; setManualResult({ winner: w, reason: 'Сдача' });"],
["detectOpening(state.log.map((l) => l.text))",
"detectOpening(state.log.filter((l) => l.tone === 'move').map((l) => l.text))"],
[/if \(state\.log\.length > prev\.log\.length\) \{\nconst lastEntry[\s\S]*?\}\n\}\nprevStateRef/,
"if (state.log.length > prev.log.length) {\nfor (const e of state.log.slice(prev.log.length)) {\nif (isRealActionLog(e.text)) framesRef.current.push({ board: state.board.map((p) => (p ? { ...p } : null)), lastMove: state.lastMove, logText: e.text })\n}\n}\nprevStateRef"],
["myColor={myColor}\npremove={premove}",
"myColor={myColor}\nautoQueen={settings.autoQueen}\npremove={premove}"],
["if (!prev.result && state.result) {\nsound.playWin()",
"if (!prev.result && state.result) {\nmatchSavedRef.current = true\nsound.playWin()"],
['setMyColor((c) => (c === "w" ? "b" : "w")); initMatch(s);',
'setMyColor((c) => (c === "w" ? "b" : "w")); setFlipped(myColor === "w"); initMatch(s);'],
])
