'use client'

import Link from 'next/link'
import { ArrowLeft, Sparkles, Zap } from 'lucide-react'
import { CARDS } from '@/lib/chaos/cards'
import { GameCard } from '@/components/game/game-card'
import { Button } from '@/components/ui/button'

export default function UltraPage() {
  const ultraCards = CARDS.filter((c) => c.rarity === 'ultra' || c.group === 'ultra')

  return (
    <main className="min-h-dvh bg-background p-4 text-foreground sm:p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex items-center justify-between gap-4 rounded-2xl border-2 border-amber-400/50 bg-card p-4 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <Zap className="size-6" />
            </div>
            <div>
              <h1 className="font-display text-xl text-amber-300">Раздел /Ultra</h1>
              <p className="text-xs text-muted-foreground">Секретные Ультра-карты (не сгорают в руке)</p>
            </div>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm" className="gap-1.5 font-display">
              <ArrowLeft className="size-4" />
              На арену
            </Button>
          </Link>
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {ultraCards.map((card) => (
            <article key={card.id} className="flex flex-col gap-3 rounded-2xl border-2 border-amber-500/40 bg-card p-4 shadow-lg">
              <div className="mx-auto w-36">
                <GameCard cardId={card.id} tooltip={false} />
              </div>
              <div className="space-y-1 text-center">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 font-display text-[10px] text-amber-300">
                  <Sparkles className="size-3" /> УЛЬТРА
                </span>
                <p className="text-xs leading-relaxed text-muted-foreground">{card.description}</p>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}
