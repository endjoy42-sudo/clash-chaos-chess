'use client'

import { useEffect, useState } from 'react'
import { fileOf, rankOf } from '@/lib/chaos/board'
import type { CardId } from '@/lib/chaos/types'

export type VfxKind =
  | 'miner_tunnel'
  | 'barrel_roll'
  | 'projectile'
  | 'lightning'
  | 'bomb_blast'
  | 'dash_slash'
  | 'teleport'
  | 'elixir_splash'
  | 'shield_pulse'
  | 'skeleton_summon'
  | 'capture_hit'

export interface VfxEvent {
  id: number
  kind: VfxKind
  fromSq?: number
  toSq: number
  cardId?: CardId
  color?: string
}

function sqCenter(sq: number, flipped: boolean) {
  const f = fileOf(sq)
  const r = rankOf(sq)
  const col = flipped ? 7 - f : f
  const row = flipped ? r : 7 - r
  return { x: (col + 0.5) * 12.5, y: (row + 0.5) * 12.5 }
}

export function cardToVfx(cardId: CardId, sel: number[], fallbackSq = 28): Omit<VfxEvent, 'id'> {
  const fromSq = sel[0]
  const toSq = sel[sel.length - 1] ?? fallbackSq
  switch (cardId) {
    case 'miner':
      return { kind: 'miner_tunnel', fromSq, toSq, cardId }
    case 'barbarian_barrel':
    case 'the_log':
    case 'hog_rider':
    case 'graveyard':
      return { kind: 'barrel_roll', fromSq, toSq, cardId }
    case 'musketeer':
    case 'magic_archer':
      return { kind: 'projectile', fromSq, toSq, cardId, color: cardId === 'magic_archer' ? '#38bdf8' : '#fb923c' }
    case 'goblinstein':
      return { kind: 'lightning', fromSq, toSq, cardId }
    case 'mighty_miner':
      return { kind: 'bomb_blast', toSq: fromSq ?? toSq, cardId }
    case 'bandit_dash':
    case 'boss_bandit':
    case 'prince':
    case 'dark_prince':
    case 'valkyrie':
    case 'tornado':
    case 'ice_spirit':
    case 'fisherman':
    case 'berserker':
    case 'goblin_giant':
    case 'three_musketeers':
    case 'phoenix':
    case 'inferno_dragon':
    case 'heroic_queen':
      return { kind: 'dash_slash', fromSq, toSq, cardId }
    case 'little_prince':
    case 'royal_ghost':
    case 'mirror':
    case 'spirit_empress':
      return { kind: 'teleport', fromSq, toSq, cardId }
    case 'goblin_curse':
    case 'elixir_golem':
    case 'lumberjack':
    case 'elixir_collector':
    case 'witch':
      return { kind: 'elixir_splash', toSq: fromSq ?? toSq, cardId, color: cardId === 'goblin_curse' ? '#4ade80' : '#c084fc' }
    case 'skeleton_king':
      return { kind: 'skeleton_summon', toSq: fromSq ?? toSq, cardId }
    default:
      return { kind: 'shield_pulse', toSq: fromSq ?? toSq, cardId }
  }
}

export function BoardVfxLayer({ events, flipped }: { events: VfxEvent[]; flipped: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {events.map((ev) => (
        <VfxItem key={ev.id} event={ev} flipped={flipped} />
      ))}
    </div>
  )
}

function VfxItem({ event, flipped }: { event: VfxEvent; flipped: boolean }) {
  const [phase, setPhase] = useState<'start' | 'end'>('start')

  useEffect(() => {
    const raf = requestAnimationFrame(() => setPhase('end'))
    return () => cancelAnimationFrame(raf)
  }, [])

  const to = sqCenter(event.toSq, flipped)
  const from = event.fromSq !== undefined ? sqCenter(event.fromSq, flipped) : to

  if (event.kind === 'miner_tunnel') {
    const cur = phase === 'start' ? from : to
    const trailSteps = [0.2, 0.4, 0.6, 0.8]
    return (
      <>
        {/* Разлом земли вдоль всего пути подкопа */}
        <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#451a03" strokeWidth="3.2" strokeLinecap="round" />
          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#b45309" strokeWidth="1.4" strokeDasharray="2.5 2" />
        </svg>

        {/* Промежуточные бугорки вскопанной земли */}
        {trailSteps.map((t, i) => (
          <span
            key={i}
            style={{
              left: `${from.x + (to.x - from.x) * t}%`,
              top: `${from.y + (to.y - from.y) * t}%`,
              animationDelay: `${i * 75}ms`,
            }}
            className="animate-miner-pop absolute size-[9%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-700 bg-amber-950/90 opacity-0"
          />
        ))}

        {/* Ползущий земляной холм + камни + золотой бур */}
        <div
          style={{
            left: `${cur.x}%`,
            top: `${cur.y}%`,
            transition: 'left 480ms cubic-bezier(0.25, 0.9, 0.35, 1), top 480ms cubic-bezier(0.25, 0.9, 0.35, 1)',
          }}
          className="absolute z-20 size-[15%] -translate-x-1/2 -translate-y-1/2"
        >
          <svg viewBox="0 0 64 64" className="size-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]">
            <ellipse cx="32" cy="42" rx="26" ry="14" fill="#451a03" stroke="#92400e" strokeWidth="3" />
            <path d="M12 42 Q22 18 32 24 Q42 16 52 42 Z" fill="#78350f" stroke="#d97706" strokeWidth="2.5" />
            <circle cx="15" cy="24" r="4" fill="#92400e" className="animate-bounce" />
            <circle cx="49" cy="22" r="3.5" fill="#b45309" className="animate-ping" />
            <polygon points="28,14 36,14 32,4" fill="#fbbf24" />
          </svg>
        </div>

        {/* Выброс земли и камней при выныривании на целевой клетке */}
        <div
          style={{ left: `${to.x}%`, top: `${to.y}%`, animationDelay: '380ms' }}
          className="animate-miner-pop absolute size-[24%] -translate-x-1/2 -translate-y-1/2 opacity-0"
        >
          <svg viewBox="0 0 80 80" className="size-full">
            <circle cx="40" cy="40" r="32" fill="rgba(180, 83, 9, 0.35)" stroke="#fbbf24" strokeWidth="4" />
            <polygon points="40,4 46,20 34,20" fill="#d97706" />
            <polygon points="12,18 26,26 18,34" fill="#92400e" />
            <polygon points="68,18 54,26 62,34" fill="#92400e" />
            <polygon points="14,62 26,52 20,44" fill="#78350f" />
            <polygon points="66,62 54,52 60,44" fill="#78350f" />
          </svg>
        </div>
      </>
    )
  }

  if (event.kind === 'projectile') {
    const cur = phase === 'start' ? from : to
    const angle = Math.atan2(to.y - from.y, to.x - from.x) * (180 / Math.PI)
    const c = event.color ?? '#fb923c'
    return (
      <>
        <div
          style={{
            left: `${cur.x}%`,
            top: `${cur.y}%`,
            transform: `translate(-50%, -50%) rotate(${angle}deg)`,
            transition: 'left 240ms linear, top 240ms linear',
            background: c,
            boxShadow: `0 0 16px ${c}`,
          }}
          className="absolute z-20 h-2 w-[12%] rounded-full"
        />
        <div
          style={{ left: `${to.x}%`, top: `${to.y}%`, animationDelay: '200ms', borderColor: c }}
          className="animate-miner-pop absolute size-[18%] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 bg-white/30 opacity-0"
        />
      </>
    )
  }

  if (event.kind === 'lightning') {
    return (
      <>
        <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#38bdf8" strokeWidth="2.2" />
          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#e0f2fe" strokeWidth="0.9" strokeDasharray="3 2" />
        </svg>
        <div
          style={{ left: `${to.x}%`, top: `${to.y}%` }}
          className="animate-miner-pop absolute size-[20%] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-sky-300 bg-sky-400/40 shadow-[0_0_25px_#38bdf8]"
        />
      </>
    )
  }

  if (event.kind === 'bomb_blast') {
    return (
      <div
        style={{ left: `${to.x}%`, top: `${to.y}%` }}
        className="animate-miner-pop absolute size-[38%] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-orange-400 bg-orange-500/45 shadow-[0_0_35px_#f97316]"
      />
    )
  }

  const ringMap: Record<string, string> = {
    barrel_roll: 'border-amber-400 bg-amber-600/35 shadow-[0_0_20px_#d97706]',
    dash_slash: 'border-amber-300 bg-amber-400/30 shadow-[0_0_22px_#fbbf24]',
    teleport: 'border-fuchsia-400 bg-purple-500/35 shadow-[0_0_24px_#d946ef]',
    elixir_splash: 'border-purple-400 bg-fuchsia-500/30 shadow-[0_0_22px_#c084fc]',
    skeleton_summon: 'border-emerald-300 bg-emerald-500/25 shadow-[0_0_22px_#34d399]',
    capture_hit: 'border-rose-400 bg-rose-500/40 shadow-[0_0_20px_#f43f5e]',
    shield_pulse: 'border-sky-300 bg-sky-400/35 shadow-[0_0_22px_#38bdf8]',
  }
  const ring = ringMap[event.kind] ?? ringMap.shield_pulse

  return (
    <div
      style={{ left: `${to.x}%`, top: `${to.y}%` }}
      className={`animate-miner-pop absolute size-[18%] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 ${ring}`}
    />
  )
}
