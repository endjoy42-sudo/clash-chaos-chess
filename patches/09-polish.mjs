import { P } from './_p.mjs'
const G = 'components/game/chaos-game.tsx'
P(G, [
["myColorRef.current = myColor",
"myColorRef.current = myColor\nconst remoteOppRef = useRef(remoteOpp)\nremoteOppRef.current = remoteOpp\nconst clocksRef = useRef(clocks)\nclocksRef.current = clocks"],
["author: remoteOpp?.name || 'Соперник'", "author: remoteOppRef.current?.name || 'Соперник'"],
[/setClocks\(\(prev\) => \{[\s\S]*?\}\)\n\}, 1000\)/,
`const cur = clocksRef.current[state.turn]
if (cur <= 1) {
clocksRef.current = { ...clocksRef.current, [state.turn]: 0 }; setClocks(clocksRef.current)
setTimeoutWinner(state.turn === 'w' ? 'b' : 'w')
if (mode === 'p2p') duelRef.current?.send({ type: 'RESIGN', winner: state.turn === 'w' ? 'b' : 'w', reason: 'timeout' })
sound.playWin()
} else {
clocksRef.current = { ...clocksRef.current, [state.turn]: cur - 1 }; setClocks(clocksRef.current) }
}, 1000)`],
["delta = iWon ? 28 : iLost ? -18 : 0", "delta = mode === 'local' ? 0 : iWon ? 28 : iLost ? -18 : 0"],
['function initMatch(seed?: number, tcOverride?: GameSettings["timeControl"]) {',
'function initMatch(seed?: number, tcOverride?: GameSettings["timeControl"], classicOverride?: boolean) {'],
["classic: activeTc !== 'none' })", "classic: classicOverride ?? settingsRef.current.modeCategory !== 'chaos' })"],
[/updateSettings\(\{ timeControl: cfg\.timeControl \}\)\ninitMatch\(cfg\.seed, cfg\.timeControl\)/,
"updateSettings({ timeControl: cfg.timeControl, modeCategory: (cfg.category ?? 'chaos') as GameSettings['modeCategory'] })\ninitMatch(cfg.seed, cfg.timeControl, (cfg.category ?? 'chaos') !== 'chaos')"],
["matchCfg: { seed: roomSeed, timeControl: settings.timeControl } })",
"matchCfg: { seed: roomSeed, timeControl: settings.timeControl, category: settings.modeCategory } })"],
])
P('lib/chaos/types.ts', [
[/export type CardId =[\s\S]*?(?=export interface Piece)/,
`export type CardId =
| 'barbarian_barrel' | 'guard_shields' | 'royal_recruits' | 'bandit_dash' | 'miner'
| 'elixir_golem' | 'royal_ghost' | 'lumberjack' | 'spirit_empress' | 'ronin'
| 'prince' | 'dark_prince' | 'witch' | 'musketeer' | 'magic_archer' | 'boss_bandit'
| 'elixir_collector' | 'mirror' | 'mighty_miner' | 'little_prince' | 'skeleton_king'
| 'goblinstein' | 'heroic_queen' | 'valkyrie' | 'the_log' | 'goblin_curse'
| 'tornado' | 'ice_spirit' | 'graveyard' | 'hog_rider' | 'inferno_dragon'
`],
])
