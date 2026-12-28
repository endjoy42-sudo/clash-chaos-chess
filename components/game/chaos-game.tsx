"use client"
import { detectOpening } from '@/lib/chaos/openings'
import { ArrowLeft, ArrowUpDown, Crown, Eye, EyeOff, Flag, FlaskConical, Handshake, Hourglass, MessageSquare, Palette, RotateCcw, Sparkles, UserPlus, Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { COLOR_NAME, findKing, inCheck } from '@/lib/chaos/board'
import { BOTS, type BotProfile, pickBotCardPlay, pickBotMove } from '@/lib/chaos/bot'
import { getLiveCoachAdvice, isRealActionLog, type CoachTip } from '@/lib/chaos/coach'
import { createInitialState, getLegalMoves } from '@/lib/chaos/engine'
import { LiveDuel, type NetMsg } from '@/lib/chaos/net'
import { CARD_SPECS } from '@/lib/chaos/effects'
import { canPlayCards, gameReducer, getPrompt } from '@/lib/chaos/reducer'
import { ARENA_BACKGROUNDS, BOARD_THEMES, DEFAULT_SETTINGS, type GameSettings, loadSettings, saveSettings, TIME_CONTROLS } from '@/lib/chaos/settings'
import { DEFAULT_PROFILE, loadProfile, type PlayerProfile, type ReplayFrame, type SavedMatch, saveProfile } from '@/lib/chaos/storage'
import type { Color, GameMove, GameState } from '@/lib/chaos/types'
import { sound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { BoardVfxLayer, cardToVfx, type VfxEvent } from './board-vfx'
import { ChessBoard, type Premove } from './chess-board'
import { CoachKingAvatar } from './cr-avatars'
import { CardBack } from './game-card'
import { ActionPanel, HandPanel, TurnPanel } from './game-sidebar'
import { LobbyScreen } from './lobby-screen'
import { type ChatLine, MatchChatPanel, QuickPhraseWheel } from './match-chat'
import { ReviewDialog } from './review-dialog'
import { SandboxDialog } from './sandbox-dialog'
import { SettingsModal } from './settings-modal'
import { SupportModal } from './support-modal'
import { UserAvatar } from './user-avatar'
import { GameOverOverlay } from './game-over-overlay'
type GameMode = 'lobby' | 'bot' | 'local' | 'online' | 'p2p'
export function ChaosGame() {
const [mode, setMode] = useState<GameMode>('lobby')
const [myColor, setMyColor] = useState<Color>('w')
const [selectedBot, setSelectedBot] = useState<BotProfile>(BOTS[1])
const [botBubble, setBotBubble] = useState<string | null>(null)
const [playerEmote, setPlayerEmote] = useState<string | null>(null)
const [chatMessages, setChatMessages] = useState<ChatLine[]>([])
const [mobileChatOpen, setMobileChatOpen] = useState(false)
const [unreadChat, setUnreadChat] = useState(0)
const [onlineSearching, setOnlineSearching] = useState(false)
const [hostingCode, setHostingCode] = useState<string | null>(null)
const [joinError, setJoinError] = useState<string | null>(null)
const [remoteOpp, setRemoteOpp] = useState<{ playerId: string; name: string; avatar: string; customAvatar?: string; trophies: number } | null>(null)
const [friendAdded, setFriendAdded] = useState(false)
const [profile, setProfile] = useState<PlayerProfile>(DEFAULT_PROFILE)
const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS)
const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsMode, setSettingsMode] = useState<"visual" | "game">("visual")
const [supportOpen, setSupportOpen] = useState(false)
const [focusMode, setFocusMode] = useState(false)
const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState)
const [clocks, setClocks] = useState<{ w: number; b: number }>({ w: 0, b: 0 })
const [timeoutWinner, setTimeoutWinner] = useState<Color | null>(null)
const [manualResult, setManualResult] = useState<{ winner: Color | null; reason: string } | null>(null)
const [drawOfferedByOpp, setDrawOfferedByOpp] = useState(false)
const [drawOfferSent, setDrawOfferSent] = useState(false)
const [rematchOffer, setRematchOffer] = useState(false)
const [rematchSent, setRematchSent] = useState(false)
const [rematchDeclined, setRematchDeclined] = useState(false)
const [flipped, setFlipped] = useState(false)
  const [reviewPly, setReviewPly] = useState<number | null>(null)
const [sandboxOpen, setSandboxOpen] = useState(false)
const [coachMode, setCoachMode] = useState(false)
const [coachHintSquares, setCoachHintSquares] = useState<number[]>([])
const [premove, setPremove] = useState<Premove | null>(null)
const [reviewMatch, setReviewMatch] = useState<{ log: GameState['log']; frames?: ReplayFrame[]; title?: string } | null>(null)
const [muted, setMuted] = useState(false)
const [vfxList, setVfxList] = useState<VfxEvent[]>([])
const [shaking, setShaking] = useState(false)
const vfxSeq = useRef(1)
const prevStateRef = useRef(state)
const framesRef = useRef<ReplayFrame[]>([])
const duelRef = useRef<LiveDuel | null>(null)
const rematchSeedRef = useRef<number>(Math.floor(Math.random() * 1e9))
const myColorRef = useRef(myColor); myColorRef.current = myColor
const remoteOppRef = useRef(remoteOpp); remoteOppRef.current = remoteOpp
const clocksRef = useRef(clocks); clocksRef.current = clocks
const settingsRef = useRef(settings); settingsRef.current = settings
const matchSavedRef = useRef(false)
const isProfileHydratedRef = useRef(false)
const [profileHydrated, setProfileHydrated] = useState(false)
useEffect(() => {
const loaded = loadProfile()
setProfile(loaded)
const loadedSettings = loadSettings(); setSettings(loadedSettings); sound.theme = loadedSettings.soundTheme
if (loaded.playerId) {
  fetch(`/api/profile?id=${loaded.playerId}`)
    .then((res) => res.json())
    .then((data) => {
      if (data && !data.error) {
        setProfile((prev) => {
          const next: PlayerProfile = {
            ...prev,
            trophies: data.trophies ?? prev.trophies,
            ratings: data.ratings ?? prev.ratings,
            wins: data.wins ?? prev.wins,
            losses: data.losses ?? prev.losses,
            streak: data.streak ?? prev.streak,
            roleTag: data.roleTag ?? prev.roleTag,
            customAvatar: data.customAvatar ?? prev.customAvatar,
            customBanner: data.customBanner ?? prev.customBanner,
            bio: data.bio ?? prev.bio,
            name: data.name ?? prev.name,
            history: data.history ?? prev.history,
          }
          saveProfile(next)
          return next
        })
      }
    })
    .catch(() => {})
    .finally(() => {
      isProfileHydratedRef.current = true
      setProfileHydrated(true)
    })
} else {
  isProfileHydratedRef.current = true
  setProfileHydrated(true)
}
return () => duelRef.current?.close()
}, [])
useEffect(() => {
if (!isProfileHydratedRef.current || !profile.playerId) return
fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) }).catch(() => {})
}, [profileHydrated, profile])
useEffect(() => { window.dispatchEvent(new CustomEvent('ccc-mode', { detail: mode })) }, [mode])
useEffect(() => { const h = () => backToMenu(); window.addEventListener('ccc-back', h); return () => window.removeEventListener('ccc-back', h) }, [])
const updateProfile = (patch: Partial<PlayerProfile>) => setProfile((prev) => { const next = { ...prev, ...patch }; saveProfile(next); return next })
const updateSettings = (patch: Partial<GameSettings>) => setSettings((prev) => { const next = { ...prev, ...patch }; if (patch.soundTheme) { sound.theme = patch.soundTheme; sound.playCapture() } saveSettings(next); return next })
const gameEnded = Boolean(state.result || timeoutWinner || manualResult)
const isAiTurn = (mode === 'bot' || mode === 'online') && state.turn === 'b' && !gameEnded
const isRemoteTurn = mode === 'p2p' && state.turn !== myColor && !gameEnded
const locked = isAiTurn || isRemoteTurn || gameEnded
const moves = useMemo(() => (state.pending || locked ? [] : getLegalMoves(state)), [state, locked])
const prompt = useMemo(() => getPrompt(state), [state])
const checked = useMemo(() => inCheck(state.board, state.turn), [state.board, state.turn])
const checkSq = checked ? findKing(state.board, state.turn) : null
const [coachTip, setCoachTip] = useState<CoachTip | null>(null)
useEffect(() => {
if (!coachMode || gameEnded) {
setCoachTip(null)
return
}
const timer = setTimeout(() => {
setCoachTip(getLiveCoachAdvice(state))
}, 250)
return () => clearTimeout(timer)
}, [coachMode, gameEnded, state])
function sendChat(text: string, isQuick = false) {
if (!isQuick && text.trim().toLowerCase() === "/ultra") {
  (window as unknown as { __cccUltra?: boolean }).__cccUltra = true;
  sound.playChaosOpen();
  setChatMessages((prev) => [...prev, { id: String(Date.now()) + Math.random(), from: "me", author: "Система", text: "⚡ Секретный раздел УЛЬТРА разблокирован в Песочнице!", isQuick: true }]);
  return;
}
setChatMessages((prev) => [...prev, { id: String(Date.now()) + Math.random(), from: "me", author: profile.name, text, isQuick }])
if (isQuick) { setPlayerEmote(text); sound.playCardSelect(); setTimeout(() => setPlayerEmote(null), 2200) }
if (mode === "p2p") duelRef.current?.send(isQuick ? { type: "EMOTE", text } : { type: "CHAT", text, sender: profile.name })
}
function triggerVfx(ev: Omit<VfxEvent, 'id'>, shake = false) {
const id = vfxSeq.current++
setVfxList((prev) => [...prev, { ...ev, id }])
if (shake) { setShaking(false); requestAnimationFrame(() => setShaking(true)) }
setTimeout(() => setVfxList((prev) => prev.filter((item) => item.id !== id)), 850)
}
function initMatch(seed?: number, tcOverride?: GameSettings["timeControl"], classicOverride?: boolean) {
const activeTc = tcOverride ?? settingsRef.current.timeControl
const tc = TIME_CONTROLS.find((t) => t.id === activeTc)
const sec = tc ? tc.seconds : 0
clocksRef.current = { w: sec, b: sec }; setClocks(clocksRef.current)
setTimeoutWinner(null)
setManualResult(null); setChatMessages([]); setDrawOfferedByOpp(false); setDrawOfferSent(false); setRematchOffer(false); setRematchSent(false); setRematchDeclined(false)
setCoachHintSquares([]); setPremove(null)
matchSavedRef.current = false; framesRef.current = []
dispatch({ type: 'RESET', seed, classic: classicOverride ?? settingsRef.current.modeCategory !== 'chaos' })
}
useEffect(() => {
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
}, [mode, gameEnded, settings.timeControl, state.turn])
function onNetMsg(m: NetMsg) {
if (m.type === 'HELLO') {
setRemoteOpp(m.user)
const cfg = m.matchCfg
if (cfg) { updateSettings({ timeControl: cfg.timeControl, modeCategory: (cfg.category ?? 'chaos') as GameSettings['modeCategory'] }); initMatch(cfg.seed, cfg.timeControl, (cfg.category ?? 'chaos') !== 'chaos') }
}
else if (m.type === 'MOVE') { sound.playMove(); haptic("light"); dispatch({ type: 'MOVE', move: m.move }) }
else if (m.type === 'CARD') { dispatch({ type: 'START_CARD', uid: m.uid }); m.targets.forEach((sq) => dispatch({ type: 'CARD_TARGET', sq })); dispatch({ type: 'CARD_CONFIRM', option: m.option }) }
else if (m.type === 'SKIP_BONUS') dispatch({ type: 'SKIP_BONUS' })
else if (m.type === 'EMOTE') { setPlayerEmote(m.text); setChatMessages((prev) => [...prev, { id: String(Date.now()) + Math.random(), from: 'opp', author: remoteOppRef.current?.name || 'Соперник', text: m.text }]); sound.playCardSelect(); haptic("heavy"); setTimeout(() => setPlayerEmote(null), 2200) }
else if (m.type === 'CHAT') { setChatMessages((prev) => [...prev, { id: String(Date.now()) + Math.random(), from: 'opp', author: m.sender || 'Соперник', text: m.text }]); setUnreadChat((u) => u + 1); sound.playCardSelect() }
else if (m.type === 'RESIGN') { sound.playWin(); setManualResult({ winner: m.winner, reason: m.reason === 'timeout' ? 'Время вышло!' : 'Соперник сдался' }) }
else if (m.type === 'DRAW_OFFER') {
if (drawOfferSent) {
  sound.playWin();
  setDrawOfferedByOpp(false);
  setDrawOfferSent(false);
  setManualResult({ winner: null, reason: 'Ничья по соглашению' });
  dispatch({ type: 'DRAW_AGREE' } as any);
  duelRef.current?.send({ type: 'DRAW_ACCEPT' } as any);
} else {
  setDrawOfferedByOpp(true);
  sound.playCardSelect();
}
}
else if (m.type === 'DRAW_DECLINE') { setDrawOfferSent(false); setPlayerEmote('Ничья отклонена'); setTimeout(() => setPlayerEmote(null), 2000) }
else if (m.type === 'DRAW' || (m.type as string) === 'DRAW_ACCEPT') { sound.playWin(); setDrawOfferedByOpp(false); setDrawOfferSent(false); setManualResult({ winner: null, reason: 'Ничья по соглашению' }) }
if (m.type === 'REMATCH_OFFER') {
if (rematchSent) {
  const oppSeed = (m as any).seed ?? Math.floor(Math.random() * 1e9);
  const mySeed = rematchSeedRef.current;
  const unifiedSeed = Math.min(mySeed, oppSeed);
  const nc = myColorRef.current === 'w' ? 'b' : 'w';
  setMyColor(nc);
  setFlipped(nc === 'b');
  const activeTc = settingsRef.current.timeControl;
  const tc = TIME_CONTROLS.find((t) => t.id === activeTc);
  const sec = tc ? tc.seconds : 0;
  clocksRef.current = { w: sec, b: sec };
  setClocks(clocksRef.current);
  setDrawOfferSent(false);
  setRematchSent(false);
  initMatch(unifiedSeed);
  sound.playChaosOpen();
} else {
  setRematchOffer(true);
  setRematchDeclined(false);
}
}
if (m.type === 'REMATCH_ACCEPT') { const nc = myColorRef.current === 'w' ? 'b' : 'w'; setMyColor(nc); setFlipped(nc === 'b'); initMatch(m.seed); sound.playChaosOpen() }
if (m.type === 'REMATCH_DECLINE') { setRematchSent(false); setRematchDeclined(true) }
}
useEffect(() => {
const prev = prevStateRef.current
if (state.log.length === 0) framesRef.current = []
if (state.log.length > prev.log.length) {
for (const e of state.log.slice(prev.log.length)) {
if (isRealActionLog(e.text)) framesRef.current.push({ board: state.board.map((p) => (p ? { ...p } : null)), lastMove: state.lastMove, logText: e.text })
}
}
prevStateRef.current = state
if (mode === 'lobby') return
if (!prev.chaosOpened && state.chaosOpened) { sound.playChaosOpen(); triggerVfx({ kind: 'teleport', toSq: 27 }, true) }
if (prev.pending && !state.pending && prev.hands[prev.turn].length > state.hands[prev.turn].length) {
const cardId = prev.pending.cardId; sound.playCardCast(cardId); const kingSq = findKing(state.board, prev.turn)
triggerVfx(cardToVfx(cardId, prev.pending.selection, kingSq >= 0 ? kingSq : 28), ['miner', 'mighty_miner', 'goblinstein', 'barbarian_barrel', 'skeleton_king'].includes(cardId))
}
if (prev.bombs.length > state.bombs.length) {
const exploded = prev.bombs.find((b) => !state.bombs.some((nb) => nb.sq === b.sq))
if (exploded) { sound.playExplosion(); triggerVfx({ kind: 'bomb_blast', toSq: exploded.sq }, true) }
}
if (!prev.result && state.result) sound.playWin()
else if (prev.turn !== state.turn && checked) sound.playCheck()
}, [state, checked, mode, selectedBot, remoteOpp, myColor])
useEffect(() => {
if (mode === 'lobby' || !gameEnded || matchSavedRef.current) return
matchSavedRef.current = true
const winner = state.result?.winner ?? timeoutWinner ?? manualResult?.winner ?? null
const iWon = winner === myColor, iLost = winner !== null && winner !== myColor
const delta = mode === 'local' ? 0 : iWon ? 28 : iLost ? -18 : 0
const oppName = mode === 'bot' ? selectedBot.name : remoteOpp ? remoteOpp.name : 'Локальный игрок'
if (iLost && mode === 'bot') setBotBubble(selectedBot.tauntWin)
setProfile((p) => {
const tcKey = settings.timeControl === '1m' ? 'bullet' : settings.timeControl === '3m' ? 'blitz' : settings.timeControl === '10m' ? 'rapid' : 'chaos'
const match: SavedMatch = { id: String(Date.now()), date: new Date().toLocaleDateString('ru-RU'), mode: mode === 'p2p' || mode === 'online' ? 'online' : mode === 'bot' ? 'bot' : 'local', timeControl: settings.timeControl, opponent: oppName, winner: iWon ? 'w' : iLost ? 'b' : 'draw', trophyDelta: delta, log: state.log, frames: [...framesRef.current] }
const next: PlayerProfile = { ...p, trophies: Math.max(0, p.trophies + delta), ratings: { ...p.ratings, [tcKey]: Math.max(100, (p.ratings?.[tcKey] ?? 800) + delta) }, wins: p.wins + (iWon ? 1 : 0), losses: p.losses + (iLost ? 1 : 0), streak: iWon ? p.streak + 1 : 0, history: [match, ...p.history].slice(0, 20) }
saveProfile(next); return next
})
}, [gameEnded, mode, state, myColor, selectedBot, remoteOpp, settings.timeControl, timeoutWinner, manualResult])
useEffect(() => {
if (!premove || locked || state.pending || gameEnded) return
if (state.turn !== myColor) return
const legal = getLegalMoves(state).find((m) => m.from === premove.from && m.to === premove.to && (!m.promotion || m.promotion === 'q'))
setPremove(null)
if (legal) {
if (state.board[legal.to]) { sound.playCapture(); haptic("medium"); } else { sound.playMove(); }
dispatch({ type: 'MOVE', move: legal })
if (mode === 'p2p') duelRef.current?.send({ type: 'MOVE', move: legal })
}
}, [premove, locked, state, myColor, gameEnded, mode])
useEffect(() => {
if (!isAiTurn) return
const activeBot = mode === 'online' ? BOTS[2] : selectedBot
const timer = setTimeout(() => {
const cardPlay = pickBotCardPlay(state, activeBot)
if (cardPlay) { if (mode === 'bot') setBotBubble(activeBot.tauntCard); dispatch({ type: 'START_CARD', uid: cardPlay.uid }); cardPlay.targets.forEach((sq) => dispatch({ type: 'CARD_TARGET', sq })); dispatch({ type: 'CARD_CONFIRM', option: cardPlay.option }); return }
const move = pickBotMove(state, activeBot)
if (move) { if (state.board[move.to]) sound.playCapture(); else sound.playMove(); dispatch({ type: 'MOVE', move }) }
}, 650)
return () => clearTimeout(timer)
}, [isAiTurn, state, mode, selectedBot])
useEffect(() => { if (state.chaosBannerKey === null) return; const t = setTimeout(() => dispatch({ type: 'DISMISS_BANNER' }), 2200); return () => clearTimeout(t) }, [state.chaosBannerKey])
const toggleMute = () => { const next = !muted; sound.muted = next; setMuted(next) }
function backToMenu() { duelRef.current?.close(); duelRef.current = null; setHostingCode(null); setRemoteOpp(null); setFriendAdded(false); setMode("lobby") }
const handleBoardMove = useCallback((move: GameMove) => {
setCoachHintSquares([])
const finalMove = settings.autoQueen && move.promotion ? { ...move, promotion: 'q' as const } : move
if (state.board[finalMove.to]) sound.playCapture(); else sound.playMove()
dispatch({ type: 'MOVE', move: finalMove })
if (mode === 'p2p') duelRef.current?.send({ type: 'MOVE', move: finalMove })
}, [settings.autoQueen, state.board, mode])
const theme = BOARD_THEMES[settings.boardTheme]
const openingName = useMemo(() => detectOpening(state.log.filter((l) => l.tone === 'move').map((l) => l.text)), [state.log])
const haptic = (style: "light" | "medium" | "heavy") => {
try { (window as unknown as { Telegram?: { WebApp?: { HapticFeedback?: { impactOccurred?: (s: string) => void } } } }).Telegram?.WebApp?.HapticFeedback?.impactOccurred?.(style) } catch {}
}
const isCustomBg = settings.arenaBg === "custom" && Boolean(settings.customBg)
const dimAlpha = (settings.bgDim ?? 55) / 100
const arenaStyle = isCustomBg
? `linear-gradient(rgba(9, 13, 22, ${dimAlpha}), rgba(9, 13, 22, ${dimAlpha})), url(${settings.customBg}) center / cover no-repeat`
: ARENA_BACKGROUNDS[settings.arenaBg].style
const themeVars = { "--board-light": theme.light, "--board-dark": theme.dark } as React.CSSProperties
if (mode === "lobby") {
return (
<div data-ui={settings.uiTheme ?? 'royale'} style={{ ...themeVars, background: arenaStyle || undefined }}>
<LobbyScreen
profile={profile} settings={settings} muted={muted} onlineSearching={onlineSearching} hostingCode={hostingCode} joinError={joinError}
onUpdateProfile={updateProfile} onUpdateSettings={updateSettings} onToggleMute={toggleMute}
onOpenSettings={(m = "visual") => { setSettingsMode(m); setSettingsOpen(true) }} onOpenSupport={() => setSupportOpen(true)}
onOpenMatchReview={(m) => setReviewMatch({ log: m.log, frames: m.frames, title: `Матч против ${m.opponent} (${m.date})` })}
onStartCoach={() => { sound.playCardSelect(); setCoachMode(true); setMyColor("w"); setSelectedBot(BOTS[1]); setBotBubble(null); setFlipped(false); initMatch(); setMode("bot") }}
onStartBot={(bot, side = "w") => { sound.playCardSelect(); setCoachMode(false); const myCol: Color = side === "random" ? (Math.random() < 0.5 ? "w" : "b") : side; setMyColor(myCol); setSelectedBot(bot); setBotBubble(bot.tauntStart); setFlipped(myCol === "b"); initMatch(); setMode("bot") }}
onStartOnline={() => {
sound.playCardSelect(); setCoachMode(false); setOnlineSearching(true)
const names = ["RoyalGrandmaster", "PekkaSlayer_99", "HogRiderChess", "IceWizardPRO"]
setTimeout(() => { setOnlineSearching(false); setMyColor("w"); setRemoteOpp({ playerId: "CCC-LIVE", name: names[Math.floor(Math.random() * names.length)], avatar: "⚔️", trophies: Math.max(400, profile.trophies + 35) }); setFlipped(false); initMatch(); setMode("online"); sound.playChaosOpen() }, 1000)
}}
onHostRoom={(side = "w") => {
setJoinError(null); duelRef.current?.close(); const d = new LiveDuel(); duelRef.current = d
const myCol: Color = side === "random" ? (Math.random() < 0.5 ? "w" : "b") : side;
d.host((code) => setHostingCode(code), () => { setHostingCode(null); setCoachMode(false); setMyColor(myCol); setFlipped(myCol === "b"); setMode("p2p"); const roomSeed = Math.floor(Math.random() * 1e9); initMatch(roomSeed, settingsRef.current.timeControl); d.send({ type: "HELLO", user: { playerId: profile.playerId, name: profile.name, avatar: profile.avatar, customAvatar: profile.customAvatar, trophies: profile.trophies }, matchCfg: { seed: roomSeed, timeControl: settingsRef.current.timeControl, category: settingsRef.current.modeCategory } }); sound.playChaosOpen() }, onNetMsg, backToMenu)
}}
onJoinRoom={(code, oppInfo) => {
setJoinError(null); duelRef.current?.close(); const d = new LiveDuel(); duelRef.current = d
if (oppInfo) setRemoteOpp(oppInfo)
d.join(code, () => { setCoachMode(false); setMyColor("b"); setFlipped(true); initMatch(); setMode("p2p"); d.send({ type: "HELLO", user: { playerId: profile.playerId, name: profile.name, avatar: profile.avatar, customAvatar: profile.customAvatar, trophies: profile.trophies } }); sound.playChaosOpen() }, onNetMsg, (err) => setJoinError(err), () => { setJoinError('Соперник отключился'); backToMenu() })
}}
onCancelRoom={() => { duelRef.current?.close(); setHostingCode(null) }}
onStartLocal={(openSb) => { sound.playCardSelect(); setCoachMode(false); setMyColor("w"); setBotBubble(null); setRemoteOpp(null); setFlipped(false); initMatch(); setMode("local"); if (openSb) setSandboxOpen(true) }}
/>
<ReviewDialog open={Boolean(reviewMatch)} onClose={() => setReviewMatch(null)} log={reviewMatch?.log ?? []} frames={reviewMatch?.frames} title={reviewMatch?.title} onOpenInEditor={(b, t) => { setReviewMatch(null); duelRef.current?.close(); setHostingCode(null); setRemoteOpp(null); setCoachMode(false); setMyColor('w'); setFlipped(false); dispatch({ type: 'LOAD_BOARD', board: b, turn: t }); setMode('local'); setSandboxOpen(true) }} />
<SettingsModal mode={settingsMode} open={settingsOpen} onClose={() => setSettingsOpen(false)} settings={settings} onChange={updateSettings} />
<SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} playerId={profile.playerId} />
</div>
)
}
const top: Color = flipped ? "w" : "b"
const bottom: Color = flipped ? "b" : "w"
const oppTitle = mode === "bot" ? `${selectedBot.avatar} ${selectedBot.name} (${selectedBot.rating})` : remoteOpp ? `${remoteOpp.name} (${remoteOpp.trophies})` : undefined
const finalWinner = state.result ? state.result.winner : timeoutWinner ?? manualResult?.winner ?? null
const finalReason = state.result ? (state.result.kind === "mate" ? "Мат!" : "Пат!") : timeoutWinner ? "Время вышло!" : manualResult?.reason ?? ""
  const totalPlies = framesRef.current.length;
  const viewFrame = reviewPly !== null && framesRef.current[reviewPly] ? framesRef.current[reviewPly] : null;
  const displayState = viewFrame ? { ...state, board: viewFrame.board, lastMove: viewFrame.lastMove } : state;
  return (
    <main data-ui={settings.uiTheme ?? 'royale'} className={cn('flex h-[100dvh] overflow-hidden flex-col justify-between', (settings.uiTheme ?? 'royale') === 'royale' && settings.arenaBg === 'default' && 'cr-arena-bg')} style={{ ...themeVars, background: arenaStyle || undefined }}>
<header className="z-30 shrink-0 border-b border-border bg-popover/95 pt-[calc(var(--tg-top,0px)+0.35rem)] shadow-sm backdrop-blur">
<section className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-0 sm:px-3 py-1.5 sm:py-2.5 lg:px-6">
<span className="flex items-center gap-2">
<Button variant="outline" size="sm" className="border-2" onClick={backToMenu}><ArrowLeft className="size-4" />Меню</Button>
<span>
<h1 className="font-display text-base leading-none text-outline sm:text-xl">Chaos Chess</h1>
<small className="text-[11px] text-muted-foreground">{mode === "p2p" ? "Онлайн 1 на 1" : mode === "bot" ? selectedBot.name : mode === "online" ? "Рейтинг" : "На двоих"}{openingName ? " · " + openingName : ""}</small>
</span>
</span>
<nav className="flex flex-wrap items-center gap-1.5">
{remoteOpp && !profile.friends.some((f) => f.id === remoteOpp.playerId) && (
<Button variant="outline" size="sm" className="border-2 border-emerald-400/60 text-emerald-300" onClick={() => { updateProfile({ friends: [{ id: remoteOpp.playerId, name: remoteOpp.name, avatar: remoteOpp.avatar, customAvatar: remoteOpp.customAvatar, rating: remoteOpp.trophies }, ...profile.friends] }); setFriendAdded(true) }}>
<UserPlus className="size-4" />
</Button>
)}
<Button variant="outline" size="sm" className={cn("border-2", coachMode && "border-amber-400 bg-amber-500/20 text-amber-200")} onClick={() => { setCoachMode((c) => !c); setCoachHintSquares([]) }}><Crown className="size-4 text-amber-400" /></Button>
<Button variant="outline" size="sm" className="border-2" onClick={() => setReviewMatch({ log: state.log, frames: [...framesRef.current], title: "Разбор партии" })}><Sparkles className="size-4 text-cyan-400" /></Button>
<Button variant="outline" size="sm" className="border-2" onClick={() => setSettingsOpen(true)}><Palette className="size-4 text-primary" /></Button>
<Button variant="outline" size="sm" className={cn("border-2", focusMode && "border-primary bg-primary/20")} onClick={() => setFocusMode((f) => !f)}>{focusMode ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</Button>
<Button variant="outline" size="sm" className="border-2" onClick={toggleMute}>{muted ? <VolumeX className="size-4 text-destructive" /> : <Volume2 className="size-4 text-primary" />}</Button>
<Button variant="outline" size="sm" className="border-2" onClick={() => setFlipped((f) => !f)}><ArrowUpDown className="size-4" /></Button>
{mode !== "p2p" && <Button size="sm" className="font-display" onClick={() => setSandboxOpen(true)}><FlaskConical className="size-4" /></Button>}
</nav>
</section>
</header>
<section className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col justify-between gap-1 py-1 px-0 sm:p-3 lg:flex-row lg:items-start lg:justify-center lg:gap-5 lg:p-6">
{!focusMode && (
<MatchChatPanel messages={chatMessages} onSend={sendChat} className="hidden h-[560px] w-64 shrink-0 xl:flex" />
)}
<article className={cn("mx-auto flex min-h-0 w-full max-w-[640px] flex-1 flex-col justify-between gap-1.5 lg:mx-0 lg:w-[min(calc(100dvh-11rem),46rem)] lg:max-w-none lg:flex-none", shaking && "animate-board-shake")} onAnimationEnd={() => setShaking(false)}>
{coachMode && !gameEnded && (
<div className="flex h-[80px] items-center justify-between gap-2.5 rounded-xl border-2 border-amber-400/70 bg-popover px-0 sm:px-3 py-2 text-xs shadow-sm">
{coachTip ? (() => {
const tip = coachTip
return (
<>
<span className="flex min-w-0 items-center gap-2.5">
<CoachKingAvatar mood={tip.mood} />
<span className="min-w-0">
<strong className="block font-display text-xs text-amber-300">{tip.title}</strong>
<span className="block leading-snug text-foreground">{tip.message}</span>
</span>
</span>
{tip.bestMove && state.turn === myColor && (
<Button size="sm" className="shrink-0 bg-amber-400 font-display text-xs text-slate-950 hover:bg-amber-300" onClick={() => setCoachHintSquares([tip.bestMove!.from, tip.bestMove!.to])}>Показать</Button>
)}
</>
)
})() : (
<span className="flex items-center gap-2.5 text-muted-foreground">
<CoachKingAvatar mood="happy" />
<span className="block leading-snug">Совет Короля думает...</span>
</span>
)}
</div>
)}
{mode === "bot" && !coachMode && botBubble && <p className="flex items-center gap-2 rounded-xl border-2 border-primary/50 bg-popover px-0 sm:px-3 py-1.5 text-xs"><span className="text-base">{selectedBot.avatar}</span>«{botBubble}»</p>}
<div className="flex items-center gap-1.5 px-1.5 sm:px-0"><div className="min-w-0 flex-1"><div className="flex items-center gap-1.5 px-1.5 sm:px-0"><div className="min-w-0 flex-1"><MoveStrip log={state.log} activePly={reviewPly} onSelectPly={(idx) => setReviewPly(idx >= totalPlies - 1 ? null : idx)} /></div>{!focusMode && <div className="shrink-0 lg:hidden"><TurnPanel state={state} inCheck={checked} compact /></div>}</div></div>{!focusMode && <div className="shrink-0 lg:hidden"><TurnPanel state={state} inCheck={checked} compact /></div>}</div>
<PlayerStrip color={top} state={state} customTitle={top !== myColor ? oppTitle : undefined} thinking={locked && !gameEnded} clockSec={settings.timeControl !== "none" ? clocks[top] : undefined} avatarImg={top !== myColor ? remoteOpp?.customAvatar : undefined} avatarEmoji={top !== myColor ? remoteOpp?.avatar : undefined} roleTag={top !== myColor ? remoteOpp?.roleTag : undefined} />
<ChessBoard
state={displayState}
canPremove={settings.premoves && (mode === 'bot' || mode === 'online' || mode === 'p2p') && state.turn !== myColor && !gameEnded}
myColor={myColor}
autoQueen={settings.autoQueen}
premove={premove}
onPremoveChange={setPremove} moves={moves} cardTargets={prompt && !locked ? prompt.targets : null} cardSelection={state.pending?.selection.length ? state.pending.selection : coachHintSquares} checkSq={checkSq} flipped={flipped}
onMove={(m) => { if (reviewPly !== null) { setReviewPly(null); return; } handleBoardMove(m); }}
onCardTarget={(sq) => {
sound.playCardSelect()
if (mode === "p2p" && state.pending) {
const nextSel = [...state.pending.selection, sq]
if (CARD_SPECS[state.pending.cardId].autoApply?.(nextSel)) duelRef.current?.send({ type: "CARD", uid: state.pending.uid, targets: nextSel })
}
dispatch({ type: "CARD_TARGET", sq })
}}
overlay={
<>
<BoardVfxLayer events={vfxList} flipped={flipped} />
{playerEmote && (
<p className="animate-chaos-pop pointer-events-none absolute top-3 left-1/2 z-40 -translate-x-1/2 rounded-2xl border-2 border-primary bg-popover/95 px-0 sm:px-4 py-1.5 font-display text-sm text-primary shadow-xl">{playerEmote}</p>
)}
<GameOverOverlay
  open={gameEnded}
  finalReason={finalReason}
  finalWinner={finalWinner}
  myColor={myColor}
  log={state.log}
  frames={framesRef.current}
  trophyChange={finalWinner === myColor ? 25 : finalWinner === null ? 0 : -15}
  onReview={() => setReviewMatch({ log: state.log, frames: [...framesRef.current], title: 'Итог партии' })}
  onRematch={() => {
    if (mode === 'p2p') {
      const s = Math.floor(Math.random() * 1e9)
      rematchSeedRef.current = s
      setRematchSent(true)
      setRematchDeclined(false)
      duelRef.current?.send({ type: 'REMATCH_OFFER', seed: s } as any)
    } else {
      initMatch()
    }
  }}
  rematchSent={rematchSent}
  rematchDeclined={rematchDeclined}
  rematchOffer={rematchOffer}
  onAcceptRematch={() => {
    const s = Math.floor(Math.random() * 1e9)
    const nc = myColor === 'w' ? 'b' : 'w'
    setMyColor(nc)
    setFlipped(nc === 'b')
    initMatch(s)
    duelRef.current?.send({ type: "REMATCH_ACCEPT", seed: s })
    sound.playChaosOpen()
  }}
  onDeclineRematch={() => {
    setRematchOffer(false)
    duelRef.current?.send({ type: "REMATCH_DECLINE" })
  }}
  backToMenu={backToMenu}
  mode={mode}
/>
{!gameEnded && drawOfferedByOpp && (
<section className="absolute inset-0 z-40 flex items-center justify-center bg-popover/80 py-2 px-0 sm:p-4 backdrop-blur-[2px]">
<article className="animate-chaos-pop flex flex-col items-center gap-1.5 sm:gap-3 rounded-2xl border-2 border-sky-400 bg-card px-6 py-5 text-center shadow-2xl">
<Handshake className="size-9 text-sky-400" />
<h3 className="font-display text-xl">Предложена ничья</h3>
<p className="text-xs text-muted-foreground">Соперник предлагает завершить партию вничью</p>
<span className="flex gap-2">
<Button size="sm" className="bg-emerald-500 font-display text-slate-950" onClick={() => { setDrawOfferedByOpp(false); sound.playWin(); setManualResult({ winner: null, reason: 'Ничья по соглашению' }); duelRef.current?.send({ type: 'DRAW' }) }}>Принять</Button>
<Button size="sm" variant="outline" onClick={() => { setDrawOfferedByOpp(false); duelRef.current?.send({ type: 'DRAW_DECLINE' }) }}>Отклонить</Button>
</span>
</article>
</section>
)}
{!gameEnded && state.chaosBannerKey !== null && (
<section key={state.chaosBannerKey} className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-popover/40">
<p className="animate-chaos-pop rounded-2xl border-4 border-foreground bg-chaos px-6 py-4 font-display text-4xl text-foreground text-outline shadow-[0_8px_0_rgb(0_0_0/0.45)] sm:text-6xl">ХАОС ОТКРЫТ!</p>
</section>
)}
</>
}
/>
<PlayerStrip color={bottom} state={state} customTitle={bottom === myColor ? `${settings.flair} ${profile.name} (${profile.trophies})` : undefined} clockSec={settings.timeControl !== 'none' ? clocks[bottom] : undefined} avatarImg={bottom === myColor ? profile.customAvatar : undefined} avatarEmoji={bottom === myColor ? profile.avatar : undefined} roleTag={bottom === myColor ? profile.roleTag : undefined} />
<div className="flex flex-col gap-2 lg:hidden">
<ActionPanel state={state} prompt={prompt} dispatch={(action) => { if (mode === 'p2p' && action.type === 'CARD_CONFIRM' && state.pending) duelRef.current?.send({ type: 'CARD', uid: state.pending.uid, targets: state.pending.selection, option: action.option }); if (mode === 'p2p' && action.type === 'SKIP_BONUS') duelRef.current?.send({ type: 'SKIP_BONUS' }); dispatch(action) }} />
{!focusMode && <HandPanel state={state} canPlay={canPlayCards(state) && !locked} dispatch={dispatch} myColor={myColor} hideOpponentHand={mode === "p2p"} compact />}
</div>
<footer className="relative flex shrink-0 items-center justify-between gap-1.5 border-t border-border bg-card/95 px-2 py-1.5 sm:rounded-xl sm:border-2 sm:px-3">
<span className="flex items-center gap-1">
{!gameEnded ? (
<>
<Button size="sm" variant="outline" disabled={drawOfferSent} className="h-10 px-2.5 text-xs" onClick={() => {
if (mode === 'p2p') { setDrawOfferSent(true); duelRef.current?.send({ type: 'DRAW_OFFER' }) }
else { sound.playWin(); setManualResult({ winner: null, reason: 'Ничья по соглашению' }) }
}}><Handshake className="size-4 text-sky-400" /><span className="hidden sm:inline">{drawOfferSent ? 'Ждём...' : 'Ничья'}</span></Button>
<Button size="sm" variant="outline" className="h-10 px-2.5 text-xs text-rose-400" onClick={() => { if (!window.confirm('Сдаться и завершить партию?')) return; sound.playCapture(); const w = myColor === 'w' ? 'b' : 'w'; setManualResult({ winner: w, reason: 'Сдача' }); if (mode === 'p2p') duelRef.current?.send({ type: 'RESIGN', winner: w, reason: 'resign' }) }}><Flag className="size-4" /></Button>
</>
) : mode !== 'p2p' && (
<Button size="sm" variant="outline" className="h-10 px-2.5 text-xs" onClick={() => initMatch()}><RotateCcw className="size-4" />Заново</Button>
)}
</span>
<span className="flex items-center gap-1.5">
  <Button size="sm" variant="outline" disabled={totalPlies === 0 || reviewPly === 0} className="h-10 px-3.5 font-display text-base" onClick={() => setReviewPly((p) => p === null ? Math.max(0, totalPlies - 2) : Math.max(0, p - 1))}>←</Button>
  <Button size="sm" variant="outline" disabled={reviewPly === null} className="h-10 px-3.5 font-display text-base" onClick={() => setReviewPly((p) => p === null || p + 1 >= totalPlies - 1 ? null : p + 1)}>→</Button>
  {reviewPly !== null && (
    <Button size="sm" className="h-10 bg-amber-400 px-2.5 font-display text-xs text-slate-950" onClick={() => setReviewPly(null)}>В игру</Button>
  )}
</span>
<span className="flex items-center gap-1.5">
<Button size="sm" variant={mobileChatOpen ? "default" : "outline"} className="relative h-10 px-3 text-xs xl:hidden" onClick={() => { setMobileChatOpen((o) => !o); setUnreadChat(0) }}><MessageSquare className="size-4" />Чат{unreadChat > 0 && !mobileChatOpen && <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-rose-500 font-mono text-[10px] font-bold text-white">{unreadChat}</span>}</Button>
<QuickPhraseWheel phrases={settings.quickPhrases} onSelect={(phrase) => sendChat(phrase, true)} />
</span>
</footer>
{!focusMode && mobileChatOpen && <MatchChatPanel messages={chatMessages} onSend={sendChat} className="mt-1 h-48 xl:hidden" />}
</article>
{!focusMode && (
<aside className="hidden w-full min-w-0 flex-col gap-4 lg:flex lg:max-w-md lg:flex-1">
<TurnPanel state={state} inCheck={checked} />
<ActionPanel state={state} prompt={prompt} dispatch={(action) => { if (mode === 'p2p' && action.type === 'CARD_CONFIRM' && state.pending) duelRef.current?.send({ type: 'CARD', uid: state.pending.uid, targets: state.pending.selection, option: action.option }); if (mode === 'p2p' && action.type === 'SKIP_BONUS') duelRef.current?.send({ type: 'SKIP_BONUS' }); dispatch(action) }} />
<HandPanel state={state} canPlay={canPlayCards(state) && !locked} dispatch={dispatch} myColor={myColor} hideOpponentHand={mode === "p2p"} />
</aside>
)}
</section>
<SandboxDialog open={sandboxOpen} onClose={() => setSandboxOpen(false)} state={state} dispatch={dispatch} />
<ReviewDialog open={Boolean(reviewMatch)} onClose={() => setReviewMatch(null)} log={reviewMatch?.log ?? []} frames={reviewMatch?.frames} title={reviewMatch?.title} onOpenInEditor={(b, t) => { setReviewMatch(null); duelRef.current?.close(); setHostingCode(null); setRemoteOpp(null); setCoachMode(false); setMyColor('w'); setFlipped(false); dispatch({ type: 'LOAD_BOARD', board: b, turn: t }); setMode('local'); setSandboxOpen(true) }} />
<SettingsModal mode={settingsMode} open={settingsOpen} onClose={() => setSettingsOpen(false)} settings={settings} onChange={updateSettings} />
<SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} playerId={profile.playerId} />
</main>
)
}
function MoveStrip({ log, activePly, onSelectPly }: { log: GameState['log']; activePly: number | null; onSelectPly: (idx: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const items = useMemo(() => log.filter((e) => e.tone === 'move'), [log])
  useEffect(() => { if (ref.current && activePly === null) ref.current.scrollLeft = ref.current.scrollWidth }, [items.length, activePly])
  const currentIdx = activePly !== null ? activePly : items.length - 1
  return (
    <div ref={ref} className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap rounded-lg border border-border/70 bg-popover/85 px-2 py-1 font-mono text-xs">
      {items.length === 0 ? <span className="text-[11px] text-muted-foreground">Сделайте первый ход...</span> : items.map((e, idx) => (
        <button type="button" onClick={() => onSelectPly(idx)} key={e.id} className={cn('inline-flex items-center gap-1 rounded px-1.5 py-0.5 transition active:scale-95', idx === currentIdx ? 'bg-primary/25 font-bold text-primary ring-1 ring-primary/50' : 'text-foreground hover:bg-muted/60')}>
          <span className="text-[10px] text-muted-foreground">{idx + 1}.</span>{e.text}
        </button>
      ))}
    </div>
  )
}
const MAT_VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 }
const CAP_ICON: Record<string, string> = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' }
function getMat(board: GameState['board'], color: Color) {
  const start: Record<string, number> = { q: 1, r: 2, b: 2, n: 2, p: 8 }
  const myA: Record<string, number> = { q: 0, r: 0, b: 0, n: 0, p: 0 }, oppA: Record<string, number> = { q: 0, r: 0, b: 0, n: 0, p: 0 }
  let my = 0, opp = 0
  for (const pc of board) {
    if (!pc || pc.type === 'k' || pc.skeletonUntil !== undefined || pc.cloneUntil !== undefined) continue
    if (pc.color === color) { my += MAT_VAL[pc.type] ?? 0; myA[pc.type] = (myA[pc.type] ?? 0) + 1 }
    else { opp += MAT_VAL[pc.type] ?? 0; oppA[pc.type] = (oppA[pc.type] ?? 0) + 1 }
  }
  const icons: string[] = []
  for (const t of ['q', 'r', 'b', 'n', 'p']) {
    const net = Math.max(0, Math.max(0, start[t] - (oppA[t] ?? 0)) - Math.max(0, start[t] - (myA[t] ?? 0)))
    for (let i = 0; i < net; i++) icons.push(CAP_ICON[t])
  }
  return { adv: my - opp, icons }
}
function fmtClock(sec: number) {
const m = Math.floor(sec / 60), s = sec % 60
return `${m}:${s < 10 ? '0' : ''}${s}`
}
function PlayerStrip({ color, state, customTitle, thinking, clockSec, avatarImg, avatarEmoji, roleTag }: { color: Color; state: GameState; customTitle?: string; thinking?: boolean; clockSec?: number; avatarImg?: string; avatarEmoji?: string; roleTag?: { text: string; color: string } | null }) {
const active = state.turn === color && !state.result
const count = state.hands[color].length
const { adv, icons } = useMemo(() => getMat(state.board, color), [state.board, color])
return (
<p className={cn('flex items-center justify-between gap-2 rounded-xl border-2 px-0 sm:px-3 py-2 shadow-[0_3px_0_rgb(0_0_0/0.25)] transition-colors', active ? 'border-primary bg-card' : 'border-border/60 bg-card/60')}>
<span className="flex min-w-0 items-center gap-2">
{avatarImg || avatarEmoji ? <UserAvatar avatar={avatarEmoji ?? '🤴'} customAvatar={avatarImg} size="sm" /> : <span aria-hidden className={cn('size-4 shrink-0 rounded-full border-2', color === 'w' ? 'border-board-dark bg-board-light' : 'border-board-light bg-popover')} />}
<strong className="truncate font-display text-sm">{customTitle ?? COLOR_NAME[color]}</strong>
{roleTag && (
  <span
    className={cn(
      'inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-display font-bold uppercase tracking-wider shrink-0',
      roleTag.color === 'chroma'
        ? 'role-tag-chroma text-white shadow-[0_2px_4px_rgb(0_0_0/0.4)] border-white/30'
        : 'border-current'
    )}
    style={
      roleTag.color !== 'chroma'
        ? {
            backgroundColor: `${roleTag.color}25`,
            borderColor: roleTag.color,
            color: roleTag.color,
          }
        : undefined
    }
  >
    {roleTag.text}
  </span>
)}
{active && <small className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">{thinking ? 'ДУМАЕТ...' : 'ХОД'}</small>}
{state.collector[color] && <small className="shrink-0 rounded-full bg-chaos/25 px-1.5 py-0.5 text-[10px] font-semibold text-chaos"><Hourglass className="inline size-3" /></small>}
{(icons.length > 0 || adv > 0) && <small className="shrink-0 font-mono text-[11px] text-muted-foreground">{icons.join('')}{adv > 0 && <b className="ml-1 rounded bg-emerald-500/20 px-1 text-[10px] text-emerald-300">+{adv}</b>}</small>}
</span>
<span className="flex shrink-0 items-center gap-2">
{clockSec !== undefined && <span className={cn('rounded-lg border px-2 py-0.5 font-mono text-xs font-bold', active ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-border bg-popover text-muted-foreground')}>{fmtClock(clockSec)}</span>}
<span className="flex items-center gap-0.5">{Array.from({ length: count }, (_, i) => <CardBack key={i} className="w-4" />)}</span>
</span>
</p>
)
}
