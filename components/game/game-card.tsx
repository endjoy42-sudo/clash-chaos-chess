'use client'

import {
  Axe, Barrel, Bomb, BowArrow, ChessKnight, ChessQueen, Crosshair, Crown,
  Droplet, Footprints, Ghost, Hammer, HandFist, Hourglass,
  Logs, MirrorRectangular, Moon, Pickaxe, Shield, ShieldPlus, Skull, Snowflake, Sparkles,
  Sword, Undo2, Users, WandSparkles, Wind, Zap,
} from 'lucide-react'
import { useId, useState, type ComponentType } from 'react'
import { CARD_MAP, RARITY_LABEL } from '@/lib/chaos/cards'
import type { CardId, Rarity } from '@/lib/chaos/types'
import { cn } from '@/lib/utils'
import { CrFishermanAnchorIcon, CrInfernoDragonIcon, CrPhoenixIcon, CrValkyrieAxeIcon } from './cr-icons'

const CR_CDN = 'https://royaleapi.com'

export const CARD_SLUG: Record<CardId, string> = {
  barbarian_barrel: 'barbarian-barrel',
  guard_shields: 'guards',
  royal_recruits: 'royal-recruits',
  bandit_dash: 'bandit',
  miner: 'miner',
  elixir_golem: 'elixir-golem',
  royal_ghost: 'royal-ghost',
  lumberjack: 'lumberjack',
  spirit_empress: 'night-witch',
  ronin: 'samurai',
  prince: 'prince',
  dark_prince: 'dark-prince',
  witch: 'mother-witch',
  musketeer: 'musketeer',
  magic_archer: 'magic-archer',
  boss_bandit: 'bandit',
  elixir_collector: 'elixir-collector',
  mirror: 'mirror',
  mighty_miner: 'mighty-miner',
  little_prince: 'little-prince',
  skeleton_king: 'skeleton-king',
  goblinstein: 'goblinstein',
  heroic_queen: 'archer-queen',
  valkyrie: 'valkyrie',
  the_log: 'the-log',
  goblin_curse: 'goblin-curse',
  tornado: 'tornado',
  ice_spirit: 'ice-spirit',
  graveyard: 'graveyard',
  hog_rider: 'hog-rider',
  inferno_dragon: 'inferno-dragon',
  fisherman: 'hog-rider',
  berserker: 'valkyrie',
  goblin_giant: 'elixir-golem',
  three_musketeers: 'musketeer',
  phoenix: 'inferno-dragon',
}

type CardEmblem = ComponentType<{ className?: string; strokeWidth?: number }>

export const CARD_EMBLEMS: Record<CardId, CardEmblem> = {
  tornado: Wind,
  ice_spirit: Snowflake,
  graveyard: Skull,
  hog_rider: ChessKnight,
  inferno_dragon: CrInfernoDragonIcon,
  fisherman: CrFishermanAnchorIcon,
  berserker: Axe,
  goblin_giant: HandFist,
  three_musketeers: Users,
  phoenix: CrPhoenixIcon,
  valkyrie: CrValkyrieAxeIcon,
  the_log: Logs,
  goblin_curse: Sparkles,
  barbarian_barrel: Barrel,
  guard_shields: ShieldPlus,
  royal_recruits: Shield,
  bandit_dash: Footprints,
  miner: Pickaxe,
  elixir_golem: Droplet,
  royal_ghost: Ghost,
  lumberjack: Axe,
  spirit_empress: Moon,
  ronin: Sword,
  prince: ChessKnight,
  dark_prince: Hammer,
  witch: WandSparkles,
  musketeer: Crosshair,
  magic_archer: BowArrow,
  boss_bandit: Undo2,
  elixir_collector: Hourglass,
  mirror: MirrorRectangular,
  mighty_miner: Bomb,
  little_prince: Crown,
  skeleton_king: Skull,
  goblinstein: Zap,
  heroic_queen: ChessQueen,
}

export const rarityVar = (r: Rarity) => `var(--rarity-${r})`

interface GameCardProps {
  cardId: CardId
  life?: number
  selected?: boolean
  disabled?: boolean
  onClick?: () => void
  size?: 'md' | 'sm'
  tooltip?: boolean
  className?: string
}

export function GameCard({ cardId, life, selected, disabled, onClick, size = 'md', tooltip = true, className }: GameCardProps) {
  const card = CARD_MAP[cardId]
  const Emblem = CARD_EMBLEMS[cardId]
  const tipId = useId()
  const rc = rarityVar(card.rarity)
  const slug = CARD_SLUG[cardId]
  const sources = [`/cards/${cardId}.webp`, `${CR_CDN}/${slug}.png`]
  const [imgIdx, setImgIdx] = useState(0)
  const [allFailed, setAllFailed] = useState(false)

  return (
    <div className={cn('group relative', className)}>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={selected}
        aria-describedby={tooltip ? tipId : undefined}
        aria-label={`${card.name}, ${RARITY_LABEL[card.rarity]}${life !== undefined ? `, сгорит через ${life}` : ''}`}
        className={cn(
          'relative block aspect-[3/4] w-full rounded-2xl p-[3px] text-left transition-transform duration-150 outline-none',
          'shadow-[0_6px_0_rgb(0_0_0/0.55)] focus-visible:ring-4 focus-visible:ring-ring',
          !disabled && 'hover:-translate-y-1.5 active:translate-y-0.5 active:shadow-[0_2px_0_rgb(0_0_0/0.55)]',
          selected && '-translate-y-2 ring-4 ring-amber-300',
          disabled && 'cursor-not-allowed saturate-[0.35] opacity-70',
        )}
        style={{
          background: `linear-gradient(165deg, color-mix(in srgb, ${rc} 70%, white) 0%, ${rc} 42%, color-mix(in srgb, ${rc} 65%, black) 100%)`,
        }}
      >
        <span
          className="relative flex h-full w-full flex-col overflow-hidden rounded-[13px]"
          style={{
            background: `radial-gradient(115% 85% at 50% 28%, color-mix(in srgb, ${rc} 60%, #1d3c73) 0%, #0b1730 90%)`,
          }}
        >
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1/3 bg-gradient-to-b from-white/25 to-transparent" />
          <span className="relative flex flex-1 items-center justify-center overflow-hidden p-1">
            {!allFailed ? (
              <img
                src={sources[imgIdx]}
                alt={card.name}
                draggable={false}
                onError={() => {
                  if (imgIdx + 1 < sources.length) setImgIdx(imgIdx + 1)
                  else setAllFailed(true)
                }}
                className="relative z-10 h-full w-full object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.75)] transition-transform duration-200 group-hover:scale-105"
              />
            ) : (
              <span
                aria-hidden
                className={cn(
                  'relative flex items-center justify-center overflow-hidden rounded-xl border-2 border-white/65 ring-1 ring-black/50 shadow-[inset_0_1px_0_rgb(255_255_255/0.55),0_3px_8px_rgb(0_0_0/0.55)]',
                  size === 'md' ? 'size-15' : 'size-10',
                )}
                style={{ background: `radial-gradient(circle at 35% 25%, color-mix(in srgb, ${rc} 60%, white), ${rc} 58%, color-mix(in srgb, ${rc} 65%, black))` }}
              >
                <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/35 to-transparent" />
                <Emblem className={cn('relative text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.75)]', size === 'md' ? 'size-8' : 'size-5')} strokeWidth={2.4} />
              </span>
            )}
          </span>
          <span
            className="relative z-20 flex flex-col items-center gap-0.5 border-t-2 px-1.5 pb-1.5 pt-1 text-center"
            style={{ borderColor: rc, background: `color-mix(in srgb, ${rc} 38%, #091326)` }}
          >
            <span className={cn('font-display leading-tight text-white text-outline text-balance', size === 'md' ? 'text-[12px]' : 'text-[10px]')}>
              {card.name}
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: `color-mix(in srgb, ${rc} 75%, white)` }}>
              {RARITY_LABEL[card.rarity]}
            </span>
          </span>
        </span>
        {life !== undefined && (
          <span
            aria-hidden
            className={cn(
              'absolute -left-2 -top-2 z-30 flex size-8 items-center justify-center rounded-full border-2 border-white font-display text-base text-white text-outline shadow-[0_3px_0_rgb(0_0_0/0.55)]',
              life <= 1 && 'bg-rose-600',
            )}
            style={life > 1 ? { background: 'radial-gradient(circle at 35% 30%, #f0abfc, #c026d3 65%)' } : undefined}
          >
            {life}
          </span>
        )}
      </button>
      {tooltip && (
        <div
          role="tooltip"
          id={tipId}
          className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-3 w-60 -translate-x-1/2 rounded-xl border-2 bg-popover/95 p-3 text-xs leading-relaxed text-popover-foreground opacity-0 shadow-2xl transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
          style={{ borderColor: rc }}
        >
          <p className="font-display text-sm leading-tight text-white">{card.name}</p>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: rc }}>
            {RARITY_LABEL[card.rarity]}
          </p>
          <p className="text-pretty text-muted-foreground">{card.description}</p>
        </div>
      )}
    </div>
  )
}

export function CardBack({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('block aspect-[3/4] rounded-md border-2 border-amber-400/80 shadow-[0_2px_0_rgb(0_0_0/0.45)]', className)}
      style={{ background: 'repeating-linear-gradient(45deg, #1d3c73 0 4px, #0f2147 4px 8px)' }}
    />
  )
}
