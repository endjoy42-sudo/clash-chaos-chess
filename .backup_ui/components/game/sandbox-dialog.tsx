'use client'

import { FastForward, RotateCcw, X } from 'lucide-react'
import { type Dispatch, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { COLOR_NAME } from '@/lib/chaos/board'
import { CARDS, type CardDef } from '@/lib/chaos/cards'
import { CHAOS_START } from '@/lib/chaos/engine'
import type { GameAction } from '@/lib/chaos/reducer'
import type { Color, GameState } from '@/lib/chaos/types'
import { cn } from '@/lib/utils'
import { GameCard } from './game-card'

const GROUPS: { id: CardDef['group']; title: string }[] = [
  { id: 'pawn', title: 'Пешки' },
  { id: 'major', title: 'Фигуры и спецкарты' },
  { id: 'king', title: 'Карты короля и чемпионов' },
]

export function SandboxDialog({
  open,
  onClose,
  state,
  dispatch,
}: {
  open: boolean
  onClose: () => void
  state: GameState
  dispatch: Dispatch<GameAction>
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [color, setColor] = useState<Color>(state.turn)
  const [lastAdded, setLastAdded] = useState<string | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) {
      setColor(state.turn)
      el.showModal()
    }
    if (!open && el.open) el.close()
  }, [open, state.turn])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="sandbox-title"
      className="m-auto max-h-[92dvh] w-[min(960px,94vw)] overflow-hidden rounded-2xl border-2 border-primary bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-popover/75 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[92dvh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b px-5 py-4">
          <div>
            <h2 id="sandbox-title" className="font-display text-xl">
              Песочница (Тест карт)
            </h2>
            <p className="text-sm text-muted-foreground">Добавляйте любые карты и управляйте партией</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Закрыть песочницу">
            <X aria-hidden />
          </Button>
        </header>

        <div className="flex flex-wrap items-center gap-3 border-b px-5 py-3">
          <div role="radiogroup" aria-label="Кому добавить карту" className="flex rounded-lg border-2 bg-popover p-1">
            {(['w', 'b'] as Color[]).map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={color === c}
                onClick={() => setColor(c)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-semibold transition',
                  color === c ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {COLOR_NAME[c]}
              </button>
            ))}
          </div>
          <Button
            variant="secondary"
            disabled={state.halfMove >= CHAOS_START}
            onClick={() => dispatch({ type: 'SANDBOX_CHAOS' })}
          >
            <FastForward aria-hidden />
            Перейти к полуходу 11
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              dispatch({ type: 'RESET' })
              onClose()
            }}
          >
            <RotateCcw aria-hidden />
            Сбросить игру
          </Button>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {lastAdded ? `Добавлено: ${lastAdded}. ` : ''}Если рука полна, заменяется старшая карта.
          </p>
        </div>

        <div className="overflow-y-auto px-5 py-5">
          {GROUPS.map((g) => (
            <section key={g.id} className="mb-6 last:mb-0">
              <h3 className="mb-3 font-display text-base text-primary">{g.title}</h3>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {CARDS.filter((c) => c.group === g.id).map((c) => (
                  <li key={c.id} className="flex flex-col gap-2">
                    <GameCard
                      cardId={c.id}
                      size="sm"
                      tooltip={false}
                      onClick={() => {
                        dispatch({ type: 'SANDBOX_ADD', cardId: c.id, color })
                        setLastAdded(`${c.name} → ${COLOR_NAME[color]}`)
                      }}
                    />
                    <p className="text-xs leading-relaxed text-muted-foreground">{c.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </dialog>
  )
}
