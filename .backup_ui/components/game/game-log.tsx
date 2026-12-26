'use client'

import { useEffect, useRef } from 'react'
import type { LogEntry, LogTone } from '@/lib/chaos/types'
import { cn } from '@/lib/utils'

const TONE: Record<LogTone, string> = {
  move: 'text-foreground',
  card: 'text-primary',
  effect: 'text-chaos',
  system: 'text-muted-foreground italic',
  danger: 'text-destructive',
}

export function GameLog({ log }: { log: LogEntry[] }) {
  const ref = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const el = ref.current
    if (el) el.scrollTop = el.scrollHeight
  }, [log.length])

  return (
    <section aria-label="Журнал партии" className="flex min-h-0 flex-col rounded-xl border-2 bg-card shadow-[0_4px_0_rgb(0_0_0/0.3)]">
      <h2 className="border-b px-4 py-2.5 font-display text-base">Журнал</h2>
      <ol ref={ref} className="flex max-h-64 flex-col gap-1 overflow-y-auto px-4 py-3 text-sm leading-relaxed">
        {log.map((e) => (
          <li key={e.id} className={cn('flex items-start gap-2', TONE[e.tone])}>
            {e.color && (
              <span
                aria-hidden
                className={cn(
                  'mt-1.5 size-2.5 shrink-0 rounded-full border',
                  e.color === 'w' ? 'border-board-dark bg-board-light' : 'border-board-light bg-popover',
                )}
              />
            )}
            <span className="text-pretty">{e.text}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
