'use client'

import { AlertTriangle, Hourglass, Sparkles, X } from 'lucide-react'
import { useState, type Dispatch } from 'react'
import { Button } from '@/components/ui/button'
import { COLOR_NAME, findPiece, sqName } from '@/lib/chaos/board'
import { CARD_MAP } from '@/lib/chaos/cards'
import type { CardPrompt } from '@/lib/chaos/effects'
import { CHAOS_START, HAND_LIMIT } from '@/lib/chaos/engine'
import type { GameAction } from '@/lib/chaos/reducer'
import type { BuffKind, Color, GameState } from '@/lib/chaos/types'
import { cn } from '@/lib/utils'
import { GameCard, CARD_EMBLEMS, CARD_SLUG } from './game-card'

const BUFF_LABEL: Record<BuffKind, string> = {
  ice_spirit: 'Ледяной удар',
  inferno_dragon: 'Пламенный луч',
  valkyrie: 'Круговой удар',
  goblin_curse: 'Проклятие гоблинов',
  prince: 'Принц',
  dark_prince: 'Тёмный Принц',
  witch: 'Ведьма-бабуля',
  archer: 'Волшебный лучник',
  boss_bandit: 'Главная Бандитка',
  mighty_miner: 'Могучий Шахтёр',
  bandit_dash: 'Рывок Бандитки',
  royal_ghost: 'Королевский призрак',
  hero_cloak: 'Героический Ферзь — Плащ',
  hero_chain: 'Героический Ферзь — Цепной рывок',
}

const plural = (n: number) => (n === 1 ? 'ход' : n >= 2 && n <= 4 ? 'хода' : 'ходов')

export function TurnPanel({ state, inCheck, compact = false }: { state: GameState; inCheck: boolean; compact?: boolean }) {
  const left = Math.max(0, CHAOS_START - state.halfMove)
  const progress = Math.min(1, (state.halfMove - 1) / (CHAOS_START - 1))

  if (compact) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card/90 px-3 py-1.5 text-xs">
        <span className="flex items-center gap-1.5 font-display">
          <span className={cn('size-2.5 rounded-full border', state.turn === 'w' ? 'border-board-dark bg-board-light' : 'border-board-light bg-popover')} />
          {state.result ? 'Финал' : `Ход: ${COLOR_NAME[state.turn]}`}
          {inCheck && !state.result && <span className="rounded bg-destructive px-1.5 py-0.5 text-[10px] text-white">ШАХ!</span>}
        </span>
        {state.chaosOpened ? (
          <span className="flex items-center gap-1 font-display text-[11px] text-chaos"><Sparkles className="size-3.5" />Хаос активен</span>
        ) : (
          <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span>Хаос через {left}</span>
            <span className="h-1.5 w-14 overflow-hidden rounded-full bg-popover"><span className="block h-full bg-chaos" style={{ width: `${progress * 100}%` }} /></span>
          </span>
        )}
      </div>
    )
  }

  return (
    <section aria-label="Состояние партии" className="rounded-xl border-2 bg-card p-4 shadow-[0_4px_0_rgb(0_0_0/0.3)]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden className={cn('size-6 rounded-full border-2 shadow-[0_2px_0_rgb(0_0_0/0.4)]', state.turn === 'w' ? 'border-board-dark bg-board-light' : 'border-board-light bg-popover')} />
          <div>
            <p className="font-display text-xl leading-tight" aria-live="polite">{state.result ? 'Партия окончена' : `Ход: ${COLOR_NAME[state.turn]}`}</p>
            <p className="text-sm text-muted-foreground">Полуход {state.halfMove}</p>
          </div>
        </div>
        {inCheck && !state.result && (
          <span className="flex items-center gap-1 rounded-full bg-destructive px-3 py-1 font-display text-sm text-foreground">
            <AlertTriangle className="size-4" aria-hidden />Шах!
          </span>
        )}
      </div>
      <div className="mt-4">
        {state.chaosOpened ? (
          <p className="flex items-center gap-2 font-display text-sm text-chaos"><Sparkles className="size-4" aria-hidden />Хаос активен — карты в игре</p>
        ) : (
          <>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="font-semibold">Хаос откроется через {left} {plural(left)}</span>
              <span className="text-muted-foreground">{state.halfMove - 1}/{CHAOS_START - 1}</span>
            </div>
            <div role="progressbar" className="h-3 overflow-hidden rounded-full border border-border bg-popover">
              <div className="h-full rounded-full bg-chaos transition-[width] duration-500" style={{ width: `${progress * 100}%` }} />
            </div>
          </>
        )}
      </div>
    </section>
  )
}

function CompactCardButton({ card, canPlay, isPending, onClick }: { card: any; canPlay: boolean; isPending: boolean; onClick: () => void }) {
  const cardId = card.id ?? card.cardId
  const def = CARD_MAP[cardId] as { name: string; summary?: string; description?: string }
  const Emblem = CARD_EMBLEMS[cardId] || Sparkles
  const [imgIdx, setImgIdx] = useState(0)
  const [allFailed, setAllFailed] = useState(false)
  const slug = CARD_SLUG[cardId] || cardId
  const sources = [`/cards/${cardId}.webp`, `https://royaleapi.com/${slug}.png`]

  return (
    <button
      type="button"
      disabled={!canPlay && !isPending}
      onClick={onClick}
      className="flex items-start gap-2 rounded-xl border-2 p-2 text-left transition active:scale-[0.98] disabled:opacity-45 border-border bg-popover hover:border-primary/65"
    >
      {!allFailed ? (
        <img
          src={`/cards/${card.id ?? card.cardId}.webp`}
          alt={def?.name ?? cardId}
          onError={() => {
            if (imgIdx + 1 < sources.length) setImgIdx(imgIdx + 1)
            else setAllFailed(true)
          }}
          className="h-11 w-9 shrink-0 object-contain"
        />
      ) : (
        <span className="flex h-11 w-9 shrink-0 items-center justify-center rounded bg-popover border border-border">
          <Emblem className="size-5 text-muted-foreground" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1">
          <strong className="font-display text-xs text-foreground leading-tight">{def?.name ?? cardId}</strong>
          <span className="shrink-0 rounded bg-chaos/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-chaos">{card.life}х</span>
        </div>
        <p className="whitespace-normal leading-tight text-[10.5px] text-muted-foreground mt-0.5">
          {def?.description ?? def?.summary ?? 'Нажми для выбора'}
        </p>
      </div>
    </button>
  )
}

export function HandPanel({ state, canPlay, dispatch, myColor, hideOpponentHand, compact = false }: { state: GameState; canPlay: boolean; dispatch: Dispatch<GameAction>; myColor?: Color; hideOpponentHand?: boolean; compact?: boolean }) {
  const viewColor = hideOpponentHand && myColor ? myColor : state.turn
  const hand = state.hands[viewColor]
  const drawIn = state.drawIn[viewColor]
  const slots = Array.from({ length: HAND_LIMIT }, (_, i) => hand[i] ?? null)

  if (compact) {
    return (
      <section aria-label={`Рука: ${COLOR_NAME[viewColor]}`} className="rounded-xl border border-border bg-card/95 px-2.5 py-2">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-display text-foreground">Карты — {COLOR_NAME[viewColor]}</span>
          {state.chaosOpened && <span className="flex items-center gap-1 text-muted-foreground"><Hourglass className="size-3" />{drawIn <= 0 ? 'сейчас' : `через ${drawIn} ${plural(drawIn)}`}</span>}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {slots.map((card, i) => {
            if (!card) {
              return (
                <div key={`empty-${i}`} className="flex h-11 items-center justify-center rounded-lg border border-dashed border-border bg-popover/40 text-[11px] text-muted-foreground">
                  {state.chaosOpened ? 'Пусто' : 'Ждёт хаоса'}
                </div>
              )
            }
            return (
              <CompactCardButton
                key={card.uid}
                card={card}
                canPlay={canPlay}
                isPending={state.pending?.uid === card.uid}
                onClick={() => dispatch({ type: 'START_CARD', uid: card.uid })}
              />
            )
          })}
        </div>
      </section>
    )
  }
  return (
    <section aria-label={`Рука: ${COLOR_NAME[viewColor]}`} className="rounded-xl border-2 bg-card p-3 shadow-[0_4px_0_rgb(0_0_0/0.3)] sm:p-4">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2 className="font-display text-sm sm:text-base">Карты — {COLOR_NAME[viewColor]}</h2>
        {state.chaosOpened && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Hourglass className="size-3.5" aria-hidden />
            {drawIn <= 0 ? 'сейчас' : `через ${drawIn} ${plural(drawIn)}`}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 px-1">
        {slots.map((card, i) =>
          card ? (
            <GameCard
              key={card.uid}
              className="animate-deal"
              cardId={card.cardId}
              life={card.life}
              selected={state.pending?.uid === card.uid}
              disabled={!canPlay && state.pending?.uid !== card.uid}
              onClick={() => dispatch({ type: 'START_CARD', uid: card.uid })}
            />
          ) : (
            <div key={`empty-${i}`} className="flex aspect-[3/4] items-center justify-center rounded-xl border-2 border-dashed border-border bg-popover/50 p-2 text-center text-xs text-muted-foreground">
              {state.chaosOpened ? 'Пустой слот' : 'Ждёт хаоса'}
            </div>
          ),
        )}
      </div>
    </section>
  )
}

export function ActionPanel({ state, prompt, dispatch }: { state: GameState; prompt: CardPrompt | null; dispatch: Dispatch<GameAction> }) {
  const pending = state.pending
  const ts = state.ts
  const buff = ts.buff
  const buffSq = buff ? findPiece(state.board, buff.pieceId) : -1

  if (!pending && !ts.chain && !ts.currentBonus && !buff && !state.flash) return null

  return (
    <section aria-live="polite" className="flex flex-col gap-2.5 rounded-xl border-2 border-primary/70 bg-secondary p-3 shadow-[0_4px_0_rgb(0_0_0/0.3)]">
      {state.flash && (
        <p role="alert" className="flex items-start gap-2 rounded-lg bg-destructive/20 p-2 text-xs text-foreground">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
          {state.flash.text}
        </p>
      )}
      {pending && prompt && (
        <div className="flex flex-col gap-2">
          <div>
            <p className="font-display text-sm text-primary">{CARD_MAP[pending.cardId].name}</p>
            <p className="text-xs leading-relaxed text-pretty">{prompt.hint}</p>
          </div>
          {prompt.options && (
            <div className="grid gap-2 sm:grid-cols-2">
              {prompt.options.map((o) => (
                <button key={o.id} type="button" onClick={() => dispatch({ type: 'CARD_CONFIRM', option: o.id })} className="rounded-lg border-2 border-primary bg-card p-2.5 text-left transition hover:-translate-y-0.5">
                  <span className="block font-display text-xs">{o.label}</span>
                  <span className="block text-[11px] text-muted-foreground">{o.description}</span>
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            {prompt.canConfirm && <Button size="sm" onClick={() => dispatch({ type: 'CARD_CONFIRM' })} className="font-display">Применить</Button>}
            <Button size="sm" variant="outline" onClick={() => dispatch({ type: 'CARD_CANCEL' })}><X aria-hidden />Отмена</Button>
          </div>
        </div>
      )}
      {!pending && buff && buffSq >= 0 && (
        <p className="flex items-center gap-2 text-xs"><Sparkles className="size-4 text-primary" aria-hidden />Активно: <span className="font-semibold">{BUFF_LABEL[buff.kind]}</span> ({sqName(buffSq)})</p>
      )}
      {ts.chain && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs">Цепной рывок: выберите соседнюю пешку (осталось {ts.chain.remaining})</p>
          <Button size="sm" variant="outline" onClick={() => dispatch({ type: 'SKIP_BONUS' })}>Завершить цепь</Button>
        </div>
      )}
      {!ts.chain && ts.currentBonus && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs"><span className="font-display text-primary">Бонусный ход</span> — {ts.currentBonus.reason}.</p>
          <Button size="sm" variant="outline" onClick={() => dispatch({ type: 'SKIP_BONUS' })}>Пропустить</Button>
        </div>
      )}
    </section>
  )
}
