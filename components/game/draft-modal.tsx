'use client'
import { Check, Shuffle, Sparkles, Swords, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CARDS } from '@/lib/chaos/cards'
import type { CardId } from '@/lib/chaos/types'
import { cn } from '@/lib/utils'
import { CARD_EMBLEMS } from './game-card'

function drawFour(): CardId[] {
  const pool = [...CARDS].sort(() => Math.random() - 0.5)
  return pool.slice(0, 4).map((c) => c.id)
}

export function DraftModal({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean
  onClose: () => void
  onConfirm: (picked: CardId[]) => void
}) {
  const [pool, setPool] = useState<CardId[]>([])
  const [picked, setPicked] = useState<CardId[]>([])

  useEffect(() => {
    if (open) {
      setPool(drawFour())
      setPicked([])
    }
  }, [open])

  if (!open) return null

  function toggleCard(id: CardId) {
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 2) return [prev[1], id]
      return [...prev, id]
    })
  }

  return (
    <section className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs">
      <article className="w-full max-w-xl rounded-2xl border-2 border-amber-400/70 bg-card p-4 shadow-2xl sm:p-5">
        <header className="flex items-center justify-between border-b border-border pb-3">
          <span className="flex items-center gap-2">
            <Sparkles className="size-5 text-amber-400" />
            <div>
              <h2 className="font-display text-lg leading-none text-outline">Драфт Арена</h2>
              <small className="text-xs text-muted-foreground">Выбери 2 карты из 4 в стартовую руку ({picked.length}/2)</small>
            </div>
          </span>
          <div className="flex items-center gap-1.5">
            <Button size="sm" variant="outline" onClick={() => { setPool(drawFour()); setPicked([]) }} title="Перебросить карты">
              <Shuffle className="size-3.5" />
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose}>
              <X className="size-4" />
            </Button>
          </div>
        </header>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {pool.map((id) => {
            const card = CARDS.find((c) => c.id === id)!
            const Icon = CARD_EMBLEMS[id]
            const active = picked.includes(id)
            return (
              <button
                key={id}
                type="button"
                onClick={() => toggleCard(id)}
                className={cn(
                  'relative flex flex-col justify-between rounded-2xl border-2 p-3 text-left transition',
                  active
                    ? 'border-amber-400 bg-amber-500/15 shadow-[0_4px_0_rgb(245_158_11/0.35)]'
                    : 'border-border bg-popover/90 hover:border-primary/60',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-card text-white">
                      <Icon className="size-4" strokeWidth={2} />
                    </span>
                    <strong className="font-display text-sm text-foreground">{card.name}</strong>
                  </span>
                  {active && (
                    <span className="flex size-6 items-center justify-center rounded-full bg-amber-400 text-slate-950">
                      <Check className="size-3.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs leading-snug text-muted-foreground">{card.description}</p>
              </button>
            )
          })}
        </div>

        <footer className="mt-4 flex gap-2">
          <Button
            disabled={picked.length !== 2}
            onClick={() => onConfirm(picked)}
            className="flex-1 bg-emerald-500 font-display text-slate-950 hover:bg-emerald-400"
          >
            <Swords className="size-4" />
            В бой с выбранной колодой!
          </Button>
          <Button variant="outline" onClick={onClose}>Отмена</Button>
        </footer>
      </article>
    </section>
  )
}
