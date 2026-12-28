'use client'
import { ArrowLeft, Bot, Check, ChevronDown, ChevronUp, Clock, Crown, Flame, FlaskConical, Gamepad2, Home, LifeBuoy, Menu, Palette, Search, Share2, Swords, Users, Volume2, VolumeX, X, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { BOTS, type BotProfile, makeCustomBot } from '@/lib/chaos/bot'
import { copyText } from '@/lib/chaos/clipboard'
import { type GameSettings, TIME_CONTROLS, type TimeControlId } from '@/lib/chaos/settings'
import { type PlayerProfile, type SavedMatch } from '@/lib/chaos/storage'
import { cn } from '@/lib/utils'
import { BotPortrait, CoachKingAvatar } from './cr-avatars'
import { CrCrownIcon, CrElixirIcon, CrSwordsIcon, CrTrophyIcon } from './cr-icons'
import { FriendsTab } from './friends-tab'
import { ProfileTab } from './profile-tab'
import { UserAvatar } from './user-avatar'
type Tab = 'play' | 'bots' | 'friends' | 'more' | 'profile'
type GameCategory = 'chaos' | 'bullet' | 'blitz' | 'rapid'
interface LobbyProps {
profile: PlayerProfile; settings: GameSettings
onUpdateSettings: (patch: Partial<GameSettings>) => void
onOpenSettings: (mode?: 'visual' | 'game') => void; onOpenSupport: () => void
muted: boolean; onlineSearching: boolean; hostingCode: string | null; joinError: string | null
onUpdateProfile: (patch: Partial<PlayerProfile>) => void; onToggleMute: () => void
onStartOnline: () => void; onHostRoom: (side: 'w' | 'b' | 'random') => void; onJoinRoom: (code: string, oppInfo?: { playerId: string; name: string; avatar: string; customAvatar?: string; trophies: number }) => void; onCancelRoom: () => void
onStartLocal: (sandbox: boolean) => void; onStartBot: (bot: BotProfile, side: 'w' | 'b' | 'random') => void; onStartCoach: () => void
onOpenMatchReview: (match: SavedMatch) => void
}
const MODE_OPTIONS: { id: GameCategory; label: string; icon: React.ReactNode; times: { tc: TimeControlId; label: string }[] }[] = [
{ id: 'chaos', label: 'Хаос (Карты)', icon: <Crown className="size-4 text-amber-400" />, times: [{ tc: 'none', label: 'Без времени' }, { tc: '3m', label: '3 мин' }, { tc: '10m', label: '10 мин' }] },
{ id: 'bullet', label: 'Пуля', icon: <Zap className="size-4 text-rose-400" />, times: [{ tc: '1m', label: '1 мин' }, { tc: 'none', label: 'Без времени' }] },
{ id: 'blitz', label: 'Блиц', icon: <Flame className="size-4 text-amber-400" />, times: [{ tc: '3m', label: '3 мин' }, { tc: 'none', label: 'Без времени' }] },
{ id: 'rapid', label: 'Рапид', icon: <Clock className="size-4 text-emerald-400" />, times: [{ tc: '10m', label: '10 мин' }, { tc: 'none', label: 'Без времени' }] },
]
export function LobbyScreen(props: LobbyProps) {
const { profile, settings, onUpdateSettings, onOpenSettings, onOpenSupport, muted, onlineSearching, hostingCode, joinError, onUpdateProfile, onToggleMute, onStartOnline, onHostRoom, onJoinRoom, onCancelRoom, onStartLocal, onStartBot, onStartCoach, onOpenMatchReview } = props
const [tab, setTab] = useState<Tab>('play')
const [newGameOpen, setNewGameOpen] = useState(false)
const [timePickerOpen, setTimePickerOpen] = useState(false)
const [liveDrawerOpen, setLiveDrawerOpen] = useState(false)
const [friendChallengeOpen, setFriendChallengeOpen] = useState(false)
const [selectedCategory, setSelectedCategory] = useState<GameCategory>('chaos')
const [copiedProfile, setCopiedProfile] = useState(false)
const [joinCode, setJoinCode] = useState('')
const [invitedFriendId, setInvitedFriendId] = useState<string | null>(null)
const invitedRef = useRef<string | null>(null)
const [duelInvite, setDuelInvite] = useState<{ fromId: string; fromName: string; fromAvatar: string; code: string; at: number } | null>(null)
const [incomingCount, setIncomingCount] = useState(0)
const profileRef = useRef(profile); profileRef.current = profile
const [selectedBotIndex, setSelectedBotIndex] = useState<number>(0)
const [botElo, setBotElo] = useState<number>(1150)
const [botColorChoice, setBotColorChoice] = useState<'w' | 'b' | 'random'>('w')
const [hostColorChoice, setHostColorChoice] = useState<'w' | 'b' | 'random'>('w')
const isRoyale = (settings.uiTheme ?? 'royale') === 'royale';
  const ratings = profile.ratings ?? { bullet: 800, blitz: 800, rapid: 800, chaos: profile.trophies }
useEffect(() => {
const target = invitedRef.current || invitedFriendId
if (!hostingCode || !target) return
invitedRef.current = null; setInvitedFriendId(null)
fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'invite', me: profile, targetId: target.trim().toUpperCase(), code: hostingCode }), signal: AbortSignal.timeout(7000) }).catch(() => {})
}, [hostingCode, invitedFriendId, profile])
useEffect(() => {
let alive = true
async function checkSocial() {
try {
const res = await fetch(`/api/social?id=${encodeURIComponent(profile.playerId.trim().toUpperCase())}&t=${Date.now()}`, { cache: 'no-store' })
if (!res.ok || !alive) return
const data = await res.json(); const box = data.box
if (!box) return
setDuelInvite(box.duelInvite && Date.now() - box.duelInvite.at < 180000 ? box.duelInvite : null)
setIncomingCount(Array.isArray(box.incoming) ? box.incoming.length : 0)
if (Array.isArray(box.acceptedFriends) && box.acceptedFriends.length > 0) {
const removed = new Set(box.removedIds || [])
const merged = [...profileRef.current.friends]; let changed = false
for (const af of box.acceptedFriends) if (!removed.has(af.id) && !merged.some((m) => m.id === af.id)) { merged.unshift(af); changed = true }
if (changed) { onUpdateProfile({ friends: merged }); fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ack_accepted', me: profile }), signal: AbortSignal.timeout(7000) }).catch(() => {}) }
}
} catch {}
}
checkSocial(); const t = setInterval(checkSocial, 2000)
return () => { alive = false; clearInterval(t) }
}, [profile.playerId])
const arenaName = profile.trophies >= 2000 ? 'Легендарная Арена' : profile.trophies >= 1400 ? 'Королевская Арена' : profile.trophies >= 800 ? 'Костяная Яма' : 'Учебный Лагерь'
const nextT = profile.trophies >= 2000 ? 3000 : profile.trophies >= 1400 ? 2000 : profile.trophies >= 800 ? 1400 : 800
const prevT = profile.trophies >= 2000 ? 2000 : profile.trophies >= 1400 ? 1400 : profile.trophies >= 800 ? 800 : 0
const leaguePct = Math.min(100, Math.max(6, Math.round(((profile.trophies - prevT) / (nextT - prevT)) * 100)))
const currentModeObj = MODE_OPTIONS.find((m) => m.id === selectedCategory) ?? MODE_OPTIONS[0]
const currentTcLabel = TIME_CONTROLS.find((t) => t.id === settings.timeControl)?.label ?? 'Без времени'
const nav: { id: Tab; label: string; icon: React.ReactNode }[] = [
{ id: 'play', label: 'Главная', icon: <Home className="size-5" /> },
{ id: 'bots', label: 'Боты', icon: <Bot className="size-5" /> },
{ id: 'friends', label: 'Друзья', icon: <Users className="size-5" /> },
{ id: 'more', label: 'Ещё', icon: <Menu className="size-5" /> },
]
return (
<main className={cn("relative flex min-h-dvh flex-col pb-28 lg:flex-row lg:pb-0", settings.arenaBg !== "default" ? "bg-transparent" : isRoyale ? "cr-arena-bg" : "bg-background")}>
{duelInvite && (
<section className="fixed inset-x-0 top-0 z-50 px-3 tma-safe-top">
<div className={"{m.group(1)} {tab === 'profile' ? 'max-w-6xl' : 'max-w-lg'} {m.group(2)}"}>
<span className="flex min-w-0 items-center gap-2.5"><UserAvatar avatar={duelInvite.fromAvatar} customAvatar={duelInvite.fromCustomAvatar} size="sm" /><span className="min-w-0"><strong className="block truncate font-display text-xs">{duelInvite.fromName}</strong><small className="block truncate text-[11px] text-emerald-300">Вызывает на дуэль!</small></span></span>
<span className="flex shrink-0 gap-1.5"><Button size="sm" className="h-8 bg-emerald-500 font-display text-xs text-slate-950" onClick={async () => { const c = duelInvite.code; const inviter = { playerId: duelInvite.fromId, name: duelInvite.fromName, avatar: duelInvite.fromAvatar, customAvatar: duelInvite.fromCustomAvatar, trophies: 800 }; setDuelInvite(null); try { await fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'clear_invite', me: profileRef.current }), signal: AbortSignal.timeout(7000) }); } catch {} onJoinRoom(c, inviter); }}>Принять</Button><Button size="sm" variant="outline" className="h-8 px-2" onClick={async () => { setDuelInvite(null); try { await fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'clear_invite', me: profileRef.current }), signal: AbortSignal.timeout(7000) }); } catch {} }}><X className="size-3.5" /></Button></span>
</div>
</section>
)}
<header className="tma-safe-top flex items-center justify-between border-b border-border/80 bg-popover/90 px-4 pb-2.5 lg:hidden">
<button type="button" onClick={() => { setNewGameOpen(false); setTab('profile') }} className="flex items-center gap-2"><UserAvatar avatar={profile.avatar} customAvatar={profile.customAvatar} size="sm" /><span className="flex items-center gap-1 rounded-lg bg-card px-2 py-0.5 text-xs font-bold text-amber-400"><Flame className="size-3.5 fill-amber-400" />{profile.streak}</span></button>
<span className="flex items-center gap-1.5 font-display text-base text-outline"><Crown className="size-5 text-emerald-400" />Chaoss</span>
<span className="flex items-center gap-1.5"><strong className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-display text-xs text-amber-300">🏆 {profile.trophies}</strong><Button variant="ghost" size="sm" className="size-8 p-0" onClick={onToggleMute}>{muted ? <VolumeX className="size-4 text-destructive" /> : <Volume2 className="size-4 text-primary" />}</Button></span>
</header>
<aside className="hidden w-64 shrink-0 flex-col justify-between border-r-2 border-border bg-popover/95 p-4 lg:flex">
<div className="space-y-4">
<div className="flex items-center gap-2 font-display text-xl text-outline"><Crown className="size-6 text-emerald-400" />Chaoss</div>
<button type="button" onClick={() => { setNewGameOpen(false); setTab('profile') }} className="flex w-full items-center gap-2.5 rounded-2xl border-2 border-border bg-card p-2.5 text-left transition hover:border-primary">
<UserAvatar avatar={profile.avatar} customAvatar={profile.customAvatar} size="sm" />
<span className="min-w-0 flex-1">
<span className="flex items-center gap-1.5">
<strong className="block truncate font-display text-sm">{profile.name}</strong>
{profile.roleTag && (
  <span
    className={cn(
      'inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] sm:text-xs font-display font-bold uppercase tracking-wider shrink-0',
      profile.roleTag.color === 'chroma'
        ? 'role-tag-chroma text-white shadow-[0_2px_4px_rgb(0_0_0/0.4)] border-white/30'
        : 'border-current'
    )}
    style={
      profile.roleTag.color !== 'chroma'
        ? {
            backgroundColor: `${profile.roleTag.color}25`,
            borderColor: profile.roleTag.color,
            color: profile.roleTag.color,
          }
        : undefined
    }
  >
    {profile.roleTag.text}
  </span>
)}
</span>
<small className="block text-xs text-amber-400">🏆 {profile.trophies} · 🔥 {profile.streak}</small>
</span>
</button>
<nav className="space-y-1">
{nav.map((n) => (<button key={n.id} type="button" onClick={() => { setNewGameOpen(false); setTab(n.id) }} className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-display text-sm transition', tab === n.id ? 'bg-emerald-500/20 text-emerald-300' : 'text-muted-foreground hover:bg-card hover:text-foreground')}>{n.icon}{n.label}</button>))}
</nav>
</div>
<div className="space-y-2 border-t border-border pt-3">
<Button variant="outline" size="sm" className="w-full justify-start" onClick={onOpenSettings}><Palette className="size-4" />Темы и звук</Button>
<Button variant="outline" size="sm" className="w-full justify-start" onClick={onToggleMute}>{muted ? <VolumeX className="size-4 text-destructive" /> : <Volume2 className="size-4 text-primary" />}{muted ? 'Включить звук' : 'Выключить звук'}</Button>
</div>
</aside>
<section className="mx-auto w-full max-w-2xl flex-1 p-4 lg:p-8">
{tab === 'play' && !newGameOpen && (
<section className="space-y-4">
<div className="grid grid-cols-2 gap-3">
<button type="button" onClick={() => setTab('bots')} className="cr-tile flex flex-col justify-between gap-2.5 rounded-2xl p-3.5 text-left">
  <div className="flex items-center -space-x-2.5">
    <BotPortrait botId="goblin" size="sm" />
    <BotPortrait botId="knight" size="sm" />
    <BotPortrait botId="heroic_queen" size="sm" />
  </div>
  <div><strong className="block font-display text-sm text-white">Играть с ботами</strong><small className="text-[11px] text-muted-foreground">650–2600 Эло</small></div>
</button>
<button type="button" onClick={onStartCoach} className="cr-tile border-amber-400/70 flex flex-col justify-between gap-2.5 rounded-2xl p-3.5 text-left">
  <div className="flex items-center justify-between">
    <CoachKingAvatar mood="happy" size="sm" />
    <span className="rounded-lg border border-amber-400/40 bg-amber-500/20 px-2 py-0.5 font-display text-[11px] sm:text-xs text-amber-200">AI-ГИД</span>
  </div>
  <div><strong className="block font-display text-sm text-amber-200">С тренером</strong><small className="text-[11px] text-muted-foreground">Разбор в бою</small></div>
</button>
</div>
<article className="rounded-2xl border border-border bg-card/90 p-3.5">
<div className="mb-1.5 flex items-center justify-between text-xs"><span className="rounded-full bg-chaos/20 px-2.5 py-0.5 font-display text-[11px] text-chaos">{arenaName}</span><span className="font-display text-amber-300">🏆 {profile.trophies} / {nextT}</span></div>
<div className="h-2 w-full overflow-hidden rounded-full bg-popover"><div style={{ width: `${leaguePct}%` }} className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300" /></div>
</article>
<article className="space-y-2">
<div className="flex items-center justify-between"><h2 className="font-display text-sm">Рейтинги</h2><button type="button" onClick={() => setTab('profile')} className="text-xs text-muted-foreground">Посмотреть всё</button></div>
<div className="grid grid-cols-4 gap-2">
<button type="button" onClick={() => { setSelectedCategory('bullet'); onUpdateSettings({ timeControl: '1m', modeCategory: 'bullet' }); setNewGameOpen(true) }} className="flex flex-col items-center cr-tile rounded-2xl p-2.5"><Zap className="mb-1 size-5 text-rose-400" /><strong className="font-display text-sm">{ratings.bullet}</strong><small className="text-[11px] sm:text-xs text-muted-foreground">Пуля</small></button>
<button type="button" onClick={() => { setSelectedCategory('blitz'); onUpdateSettings({ timeControl: '3m', modeCategory: 'blitz' }); setNewGameOpen(true) }} className="flex flex-col items-center cr-tile rounded-2xl p-2.5"><Flame className="mb-1 size-5 text-amber-400" /><strong className="font-display text-sm">{ratings.blitz}</strong><small className="text-[11px] sm:text-xs text-muted-foreground">Блиц</small></button>
<button type="button" onClick={() => { setSelectedCategory('rapid'); onUpdateSettings({ timeControl: '10m', modeCategory: 'rapid' }); setNewGameOpen(true) }} className="flex flex-col items-center cr-tile rounded-2xl p-2.5"><Clock className="mb-1 size-5 text-emerald-400" /><strong className="font-display text-sm">{ratings.rapid}</strong><small className="text-[11px] sm:text-xs text-muted-foreground">Рапид</small></button>
<button type="button" onClick={() => { setSelectedCategory('chaos'); onUpdateSettings({ timeControl: 'none', modeCategory: 'chaos' }); setNewGameOpen(true) }} className="flex flex-col items-center rounded-2xl border-2 border-purple-500/70 bg-purple-500/10 p-2.5"><Crown className="mb-1 size-5 text-purple-400" /><strong className="font-display text-sm text-purple-200">{ratings.chaos}</strong><small className="text-[11px] sm:text-xs text-purple-300">Хаос</small></button>
</div>
</article>
<article className="space-y-2">
<div className="flex items-center justify-between"><h2 className="font-display text-sm">Друзья ({profile.friends.length})</h2><button type="button" onClick={() => setTab('friends')} className="text-xs text-muted-foreground">Посмотреть всё</button></div>
<div className="grid grid-cols-3 gap-2">
<button type="button" onClick={() => setTab('friends')} className="cr-tile flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center"><Search className="size-5 text-sky-300" /><strong className="text-xs">Найти</strong></button>
<button type="button" onClick={() => setFriendChallengeOpen(true)} className="cr-tile flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center"><CrSwordsIcon className="size-5" /><strong className="text-xs">Вызов</strong></button>
<button type="button" onClick={() => { copyText(`Chaos Chess ID: ${profile.playerId}`).then((ok) => { setCopiedProfile(ok); setTimeout(() => setCopiedProfile(false), 1600) }) }} className="cr-tile flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center">{copiedProfile ? <Check className="size-5 text-emerald-400" /> : <Share2 className="size-5 text-amber-300" />}<strong className="text-xs">{copiedProfile ? 'Готово' : 'Мой ID'}</strong></button>
</div>
{hostingCode && (
<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2 text-xs">
<span>Код комнаты: <strong className="font-mono text-base tracking-widest text-emerald-300">{hostingCode}</strong></span>
<span className="flex gap-1.5"><Button size="sm" className="h-7 text-xs" onClick={() => copyText(hostingCode)}>Копировать</Button><Button size="sm" variant="ghost" className="h-7 text-xs" onClick={onCancelRoom}>Отмена</Button></span>
</div>
)}
{joinError && <p className="text-xs text-destructive">{joinError}</p>}
</article>
<Button onClick={() => setNewGameOpen(true)} size="lg" className="cr-btn-gold h-16 sm:h-14 w-full rounded-2xl font-display text-xl tracking-wide uppercase">Играть</Button>
</section>
)}
{tab === 'play' && newGameOpen && (
<section className="space-y-3">
<header className="flex items-center gap-3"><Button variant="ghost" size="sm" className="size-9 p-0" onClick={() => { setNewGameOpen(false); setTimePickerOpen(false) }}><ArrowLeft className="size-5" /></Button><h1 className="font-display text-xl">Новая партия</h1></header>
<button type="button" onClick={() => setTimePickerOpen((o) => !o)} className="flex w-full items-center justify-between rounded-2xl border-2 border-border bg-card px-4 py-3.5 text-left"><span className="flex items-center gap-2.5">{currentModeObj.icon}<strong className="font-display text-sm">{currentModeObj.label} · {currentTcLabel}</strong></span>{timePickerOpen ? <ChevronUp className="size-5" /> : <ChevronDown className="size-5" />}</button>
{timePickerOpen && (
<div className="space-y-3 rounded-2xl border-2 border-primary/50 bg-card p-3.5">
{MODE_OPTIONS.map((m) => (
<div key={m.id} className="space-y-1.5">
<span className="flex items-center gap-1.5 font-display text-xs text-muted-foreground">{m.icon}{m.label}</span>
<div className="grid grid-cols-3 gap-2">
{m.times.map((t) => <button key={`${m.id}-${t.tc}`} type="button" onClick={() => { setSelectedCategory(m.id); onUpdateSettings({ timeControl: t.tc, modeCategory: m.id }); setTimePickerOpen(false) }} className={cn('rounded-xl border-2 py-2 font-display text-xs', selectedCategory === m.id && settings.timeControl === t.tc ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-border bg-popover')}>{t.label}</button>)}
</div>
</div>
))}
</div>
)}
<Button onClick={onStartOnline} disabled={onlineSearching} size="lg" className="h-16 sm:h-14 w-full rounded-2xl border-2 border-emerald-300/60 bg-emerald-500 font-display text-lg text-slate-950 shadow-[0_5px_0_#047857]">{onlineSearching ? 'Поиск соперника...' : 'Начать партию'}</Button>
<button type="button" onClick={() => setFriendChallengeOpen(true)} className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 text-left"><Users className="size-5 text-sky-400" /><strong className="text-sm">Играть с другом</strong></button>
<button type="button" onClick={() => setTab('bots')} className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 text-left"><Bot className="size-5 text-amber-400" /><strong className="text-sm">Играть с ботами</strong></button>
<button type="button" onClick={onStartCoach} className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 text-left"><Crown className="size-5 text-amber-300" /><strong className="text-sm">Играть с тренером</strong></button>
<button type="button" onClick={() => setLiveDrawerOpen((o) => !o)} className="flex w-full items-center justify-between rounded-2xl border border-border bg-card/80 px-4 py-3 text-left text-muted-foreground"><span className="flex items-center gap-2 text-xs font-semibold"><Gamepad2 className="size-4 text-primary" />Играть вживую</span>{liveDrawerOpen ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}</button>
{liveDrawerOpen && (
<div className="grid grid-cols-2 gap-2.5">
<button type="button" onClick={() => onStartLocal(false)} className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-popover p-3.5 font-display text-xs"><Gamepad2 className="size-4 text-primary" />На одном экране</button>
<button type="button" onClick={() => onStartLocal(true)} className="flex items-center justify-center gap-2 rounded-2xl border border-chaos/50 bg-chaos/15 p-3.5 font-display text-xs text-chaos"><FlaskConical className="size-4" />Песочница карт</button>
<div className="col-span-2 space-y-2 rounded-2xl border border-border bg-popover p-3">
<span className="block font-display text-xs text-muted-foreground">Цвет создания комнаты</span>
<div className="grid grid-cols-3 gap-2">
<button type="button" onClick={() => setHostColorChoice('w')} className={cn('rounded-xl border-2 py-2.5 sm:py-2 font-display text-xs', hostColorChoice === 'w' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-border bg-card')}>⚪ Белые</button>
<button type="button" onClick={() => setHostColorChoice('random')} className={cn('rounded-xl border-2 py-2.5 sm:py-2 font-display text-xs', hostColorChoice === 'random' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-border bg-card')}>🎲 Случайно</button>
<button type="button" onClick={() => setHostColorChoice('b')} className={cn('rounded-xl border-2 py-2.5 sm:py-2 font-display text-xs', hostColorChoice === 'b' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-border bg-card')}>⚫ Чёрные</button>
</div>
<Button onClick={() => onHostRoom(hostColorChoice)} className="w-full flex items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/15 py-2.5 font-display text-xs text-emerald-300">
<Swords className="size-4" />Создать комнату по коду
</Button>
</div>
<div className="col-span-2 flex gap-2"><input value={joinCode} onChange={(e) => setJoinCode(e.target.value)} inputMode="numeric" maxLength={6} placeholder="Код комнаты друга" className="min-w-0 flex-1 rounded-xl border border-border bg-popover px-3 font-mono text-base outline-none focus:border-primary" /><Button className="font-display" onClick={() => joinCode.trim().length === 6 && onJoinRoom(joinCode)}>Войти</Button></div>
</div>
)}
</section>
)}
{tab === 'bots' && (
<section className="space-y-3">
<h2 className="font-display text-xl">Выбери бота-соперника</h2>
{BOTS.slice(0, 4).map((bot, idx) => (
<div key={bot.id} role="button" tabIndex={0} onClick={() => setSelectedBotIndex(idx)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedBotIndex(idx) }} className={cn('flex items-center gap-3 rounded-2xl border-2 p-3 cursor-pointer transition', selectedBotIndex === idx ? 'border-emerald-400 bg-card' : 'border-border bg-card/70')}>
<BotPortrait botId={bot.id} />
<span className="min-w-0 flex-1 text-left"><strong className="block font-display text-sm">{bot.name}</strong><small className="text-xs text-muted-foreground">{bot.title}</small></span>
<span className="rounded-lg bg-popover px-2 py-1 font-mono text-xs font-bold text-amber-300">{bot.rating}</span>
</div>
))}
<div role="button" tabIndex={0} onClick={() => setSelectedBotIndex(4)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedBotIndex(4) }} className={cn('rounded-2xl border-2 p-3 space-y-2 cursor-pointer transition', selectedBotIndex === 4 ? 'border-emerald-400 bg-card' : 'border-border bg-card/70')}>
<div className="flex items-center justify-between">
<span className="flex items-center gap-2.5">
<div className="flex size-10 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300 font-display text-lg">🤖</div>
<div>
<strong className="block font-display text-sm">Свой бот</strong>
<small className="text-xs text-muted-foreground">Ручной выбор Эло</small>
</div>
</span>
<span className="rounded-lg bg-popover px-2 py-1 font-mono text-xs font-bold text-amber-300">{botElo} Эло</span>
</div>
{selectedBotIndex === 4 && (
<div className="space-y-1 pt-1" onClick={(e) => e.stopPropagation()}>
<div className="flex justify-between text-xs text-muted-foreground"><span>Сложность (Эло)</span><span>{botElo}</span></div>
<input type="range" min={250} max={2600} step={50} value={botElo} onChange={(e) => setBotElo(Number(e.target.value))} className="w-full accent-emerald-400" />
</div>
)}
</div>
<div className="space-y-2 rounded-2xl border border-border bg-card p-3">
<span className="block font-display text-xs text-muted-foreground">Выбор цвета стороны</span>
<div className="grid grid-cols-3 gap-2">
<button type="button" onClick={() => setBotColorChoice('w')} className={cn('rounded-xl border-2 py-2 font-display text-xs', botColorChoice === 'w' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-border bg-popover')}>⚪ Белые</button>
<button type="button" onClick={() => setBotColorChoice('random')} className={cn('rounded-xl border-2 py-2 font-display text-xs', botColorChoice === 'random' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-border bg-popover')}>🎲 Случайно</button>
<button type="button" onClick={() => setBotColorChoice('b')} className={cn('rounded-xl border-2 py-2 font-display text-xs', botColorChoice === 'b' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-border bg-popover')}>⚫ Чёрные</button>
</div>
</div>
<Button onClick={() => {
const activeBot = selectedBotIndex < 4 ? BOTS[selectedBotIndex] : makeCustomBot(BOTS[1], botElo);
onStartBot(activeBot, botColorChoice);
}} size="lg" className="cr-btn-green h-13 w-full rounded-2xl font-display text-base">
Играть против {selectedBotIndex < 4 ? BOTS[selectedBotIndex].name : `Своего бота (${botElo})`}
</Button>
</section>
)}
{tab === 'friends' && <FriendsTab profile={profile} onUpdate={onUpdateProfile} onInvite={(f) => { if (hostingCode) onCancelRoom(); invitedRef.current = f.id; setInvitedFriendId(f.id); setTab('play'); setTimeout(() => onHostRoom('w'), 50) }} />}
{tab === 'profile' && <ProfileTab profile={profile} arenaName={arenaName} onUpdate={onUpdateProfile} onReview={onOpenMatchReview} />}
{tab === 'more' && (
<section className="space-y-3">
<h2 className="font-display text-xl">Меню арены</h2>
<div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
<button type="button" onClick={() => setTab('profile')} className="flex w-full items-center gap-3 px-4 py-3.5 text-left"><Crown className="size-5 text-amber-400" /><span className="font-semibold text-sm">Профиль и статистика</span></button>
<button type="button" onClick={() => onOpenSettings('visual')} className="flex w-full items-center gap-3 px-4 py-3.5 text-left"><Palette className="size-5 text-primary" /><span className="font-semibold text-sm">Темы, фигуры и звук</span></button>
<button type="button" onClick={() => onOpenSettings('game')} className="flex w-full items-center gap-3 px-4 py-3.5 text-left"><Gamepad2 className="size-5 text-indigo-400" /><span className="font-semibold text-sm">⚙️ Настройки игры</span></button>
<button type="button" onClick={() => setTab('friends')} className="flex w-full items-center gap-3 px-4 py-3.5 text-left"><Users className="size-5 text-sky-400" /><span className="font-semibold text-sm">Друзья ({profile.friends.length})</span></button>
<button type="button" onClick={onOpenSupport} className="flex w-full items-center gap-3 px-4 py-3.5 text-left"><LifeBuoy className="size-5 text-emerald-400" /><span className="font-semibold text-sm">Служба поддержки</span></button>
</div>
</section>
)}
</section>
{friendChallengeOpen && (
<section className="fixed inset-0 z-50 flex items-center justify-center bg-popover/90 p-4">
<div className="w-full max-w-sm space-y-3 rounded-2xl border-2 border-primary bg-card p-4">
<header className="flex items-center justify-between"><strong className="font-display">Вызвать друга</strong><Button variant="ghost" size="sm" onClick={() => setFriendChallengeOpen(false)}><X className="size-4" /></Button></header>
{profile.friends.length === 0 ? <p className="text-xs text-muted-foreground">Пока нет друзей. Добавь их во вкладке «Друзья»!</p> : profile.friends.map((f) => (
<div key={f.id} className="flex items-center justify-between rounded-xl border border-border bg-popover p-2.5"><span className="flex items-center gap-2"><UserAvatar avatar={f.avatar} customAvatar={f.customAvatar} size="sm" /><strong className="text-xs">{f.name}</strong></span><Button size="sm" className="h-8 bg-emerald-500 font-display text-xs text-slate-950" onClick={() => { setFriendChallengeOpen(false); if (hostingCode) onCancelRoom(); invitedRef.current = f.id; setInvitedFriendId(f.id); setTimeout(() => onHostRoom(), 50) }}>Вызвать</Button></div>
))}
</div>
</section>
)}
<nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-popover/95 pb-[calc(var(--tg-bottom,0px)+env(safe-area-inset-bottom,0px))] lg:hidden">
{nav.map((n) => {
const active = tab === n.id || (n.id === 'more' && tab === 'profile')
return <button key={n.id} type="button" onClick={() => { setNewGameOpen(false); setTab(n.id) }} className={cn('flex flex-1 flex-col items-center justify-center gap-1 py-2 font-display text-[11px]', active ? 'text-emerald-400' : 'text-muted-foreground')}><span className="relative">{n.icon}{n.id === 'friends' && incomingCount > 0 && <span className="absolute -top-1 -right-1.5 flex size-4 items-center justify-center rounded-full bg-rose-500 font-mono text-[11px] sm:text-xs font-bold text-white">{incomingCount}</span>}</span>{n.label}</button>
})}
</nav>
</main>
)
}
