import{readFileSync as R}from'node:fs'
let ok=0,bad=0
const T=(f,s,w=true)=>{try{const has=R(f,'utf8').includes(s);if(has===w)ok++;else{bad++;console.log('✗',f,'→',String(s).slice(0,52),w?'(нет)':'(осталось)')}}catch{bad++;console.log('✗ нет файла',f)}}
const G='components/game/chaos-game.tsx',N='lib/chaos/net.ts',D='app/api/duel/route.ts'
T(N,'/api/duel');T(N,'peerjs',false);T(N,"reason?: 'resign' | 'timeout'");T(N,'category?: string');T(N,'onGone?: () => void')
T(D,'nextSeq');T(D,'seen: { host: number; guest: number }');T(D,'EX=7200');T(D,'room.msgs.length + 1',false)
T(G,'classicOverride?: boolean');T(G,"modeCategory !== 'chaos'")
T(G,'modeCategory }');T(G,'as never',false);T(G,'lastSyncedMoveRef',false)
T(G,'const cfg = m.matchCfg');T(G,"(cfg.category ?? 'chaos')");T(G,"reason: 'timeout'")
T(G,"m.reason === 'timeout'");T(G,'{ type: "CHAT", text, sender: profile.name }');T(G,"m.type === 'CHAT'")
T(G,'const coachTip = useMemo');T(G,'{coachTip && (() => {');T(G,'const tip = getLiveCoachAdvice(state)',false)
T(G,"window.confirm('Сдаться");T(G,"filter((l) => l.tone === 'move')");T(G,'getLiveCoachAdvice, isRealActionLog')
T(G,'for (const e of state.log.slice(prev.log.length))');T(G,'autoQueen={settings.autoQueen}')
T(G,'matchSavedRef');T(G,'ccc-mode');T(G,'ccc-back');T(G,"setFlipped(nc === 'b')")
T(G,'Соперник отключился');T(G,'initMatch(); setMode("p2p"); const roomSeed',false)
T('lib/chaos/engine.ts',"buff !== 'inferno_dragon'")
T('lib/chaos/effects.ts','Math.random',false);T('lib/chaos/effects.ts','s.nextId * 31')
T('lib/chaos/reducer.ts','seed?: number');T('lib/chaos/reducer.ts','createInitialState(action.seed)')
T('lib/chaos/reducer.ts','(s.flash?.id ?? 0) + 1');T('lib/chaos/reducer.ts','nextId: s.nextId + 1',false);T('lib/chaos/reducer.ts','s.classic = false')
T('lib/chaos/settings.ts','modeCategory');T('lib/chaos/coach.ts','/^(Кр|[КСЛФ])?')
console.log(`Ядро: ${ok} ✓ / ${bad} ✗`);process.exit(bad?1:0)
