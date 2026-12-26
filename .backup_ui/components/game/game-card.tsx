"use client"
import { Flame, Snowflake, Wind } from 'lucide-react'
import {
  Axe,
  Barrel,
  Bomb,
  BowArrow,
  ChessKnight,
  ChessQueen,
  Crosshair,
  Crown,
  Droplet,
  FlaskConical,
  FlipHorizontal2,
  Footprints,
  Ghost,
  Hammer,
  Hourglass,
  type LucideIcon,
  Moon,
  Pickaxe,
  ShieldPlus,
  Skull,
  Sword, Sparkles,
  Undo2,
  Users,
  WandSparkles,
  Zap,
} from 'lucide-react'
import { useId } from 'react'
import { CARD_MAP, RARITY_LABEL } from '@/lib/chaos/cards'
import type { CardId, Rarity } from '@/lib/chaos/types'
import { cn } from '@/lib/utils'

export const CARD_EMBLEMS: Record<CardId, LucideIcon> = {
  tornado: Wind,
  ice_spirit: Snowflake,
  graveyard: Skull,
  hog_rider: Zap,
  inferno_dragon: Flame,
  valkyrie: Sword,
  the_log: Hammer,
  goblin_curse: Sparkles,
  barbarian_barrel: Barrel,
  guard_shields: ShieldPlus,
  royal_recruits: Users,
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
  mirror: FlipHorizontal2,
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
          'relative block aspect-[3/4] w-full rounded-xl p-[3px] text-left transition-transform duration-150 outline-none',
          'shadow-[0_5px_0_rgb(0_0_0/0.45)] focus-visible:ring-4 focus-visible:ring-ring',
          !disabled && 'hover:-translate-y-1 active:translate-y-0.5 active:shadow-[0_2px_0_rgb(0_0_0/0.45)]',
          selected && '-translate-y-2 ring-4 ring-primary',
          disabled && 'cursor-not-allowed saturate-[0.35] opacity-70',
        )}
        style={{
          background: `linear-gradient(160deg, color-mix(in srgb, ${rc} 60%, white) 0%, ${rc} 38%, color-mix(in srgb, ${rc} 55%, black) 100%)`,
        }}
      >
        <span
          className="relative flex h-full w-full flex-col overflow-hidden rounded-[9px]"
          style={{
            background: `radial-gradient(120% 80% at 50% 30%, color-mix(in srgb, ${rc} 55%, var(--secondary)) 0%, var(--popover) 85%)`,
          }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-foreground/25 to-transparent"
          />
          <span className="flex flex-1 items-center justify-center">
            <span
              aria-hidden
              className={cn(
                'flex items-center justify-center rounded-full border-2 border-foreground/70 shadow-[inset_0_-4px_0_rgb(0_0_0/0.3),0_3px_0_rgb(0_0_0/0.35)]',
                size === 'md' ? 'size-16' : 'size-11',
              )}
              style={{
                background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${rc} 55%, white), ${rc} 55%, color-mix(in srgb, ${rc} 60%, black))`,
              }}
            >
              <Emblem
                className={cn('text-foreground drop-shadow-[0_2px_0_rgb(0_0_0/0.5)]', size === 'md' ? 'size-9' : 'size-6')}
                strokeWidth={2.4}
              />
            </span>
          </span>
          <span
            className={cn(
              'relative z-10 flex flex-col items-center gap-0.5 border-t-2 px-1 pb-1.5 pt-1 text-center',
            )}
            style={{ borderColor: rc, background: `color-mix(in srgb, ${rc} 30%, var(--popover))` }}
          >
            <span
              className={cn(
                'font-display leading-tight text-foreground text-outline text-balance',
                size === 'md' ? 'text-[13px]' : 'text-[11px]',
              )}
            >
              {card.name}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: `color-mix(in srgb, ${rc} 70%, white)` }}>
              {RARITY_LABEL[card.rarity]}
            </span>
          </span>
        </span>
        {life !== undefined && (
          <span
            aria-hidden
            className={cn(
              'absolute -left-2 -top-2 z-20 flex size-8 items-center justify-center rounded-full border-2 border-foreground font-display text-base text-foreground text-outline shadow-[0_3px_0_rgb(0_0_0/0.45)]',
              life <= 1 && 'bg-destructive',
            )}
            style={life > 1 ? { background: 'radial-gradient(circle at 35% 30%, #d9a6ff, var(--chaos) 60%)' } : undefined}
          >
            {life}
          </span>
        )}
      </button>
      {tooltip && (
        <div
          role="tooltip"
          id={tipId}
          className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-3 w-60 -translate-x-1/2 rounded-lg border-2 bg-popover p-3 text-sm leading-relaxed text-popover-foreground opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
          style={{ borderColor: rc }}
        >
          <p className="font-display text-base leading-tight">{card.name}</p>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider" style={{ color: rc }}>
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
      className={cn(
        'block aspect-[3/4] rounded-md border-2 border-primary/70 shadow-[0_2px_0_rgb(0_0_0/0.4)]',
        className,
      )}
      style={{
        background:
          'repeating-linear-gradient(45deg, var(--secondary) 0 4px, var(--card) 4px 8px)',
      }}
    />
  )
}
