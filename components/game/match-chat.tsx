'use client'
import { MessageCircle, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export interface ChatLine {
  id: string
  from: 'me' | 'opp'
  author: string
  text: string
  isQuick?: boolean
}

const QUICK_PHRASES = [
  { text: 'Удачи! 🍀', angle: -90 },
  { text: 'Отличный ход! 👏', angle: -30 },
  { text: 'Ну и ну! 😲', angle: 30 },
  { text: 'Хорошая игра! 🤝', angle: 90 },
  { text: 'Спасибо! 👑', angle: 150 },
  { text: 'Упс! 😅', angle: -150 },
]

export function MatchChatPanel({
  messages,
  onSend,
  className,
}: {
  messages: ChatLine[]
  onSend: (text: string, isQuick?: boolean) => void
  className?: string
}) {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'nearest' })
  }, [messages.length])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const clean = input.trim()
    if (!clean) return
    onSend(clean, false)
    setInput('')
  }

  return (
    <aside className={cn('flex flex-col rounded-2xl border-2 border-border bg-card/90 p-3 shadow-lg', className)}>
      <header className="mb-2 flex items-center gap-1.5 border-b border-border/70 pb-1.5 font-display text-xs text-muted-foreground">
        <MessageCircle className="size-3.5 text-primary" />
        Чат партии
      </header>
      <div className="min-h-[120px] flex-1 space-y-1.5 overflow-y-auto pr-1 text-xs">
        {messages.length === 0 ? (
          <p className="py-6 text-center text-[11px] text-muted-foreground">Напиши сопернику или отправь фразу справа →</p>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={cn('flex flex-col', m.from === 'me' ? 'items-end' : 'items-start')}>
              <span className="mb-0.5 text-[10px] text-muted-foreground">{m.author}</span>
              <span
                className={cn(
                  'max-w-[90%] rounded-xl px-2.5 py-1.5 leading-snug break-words',
                  m.from === 'me'
                    ? m.isQuick
                      ? 'border border-amber-400/50 bg-amber-500/20 font-display text-amber-200'
                      : 'bg-primary text-primary-foreground'
                    : m.isQuick
                      ? 'border border-sky-400/50 bg-sky-500/20 font-display text-sky-200'
                      : 'bg-popover text-foreground',
                )}
              >
                {m.text}
              </span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={submit} className="mt-2 flex gap-1.5">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={120}
          placeholder="Сообщение..."
          className="min-w-0 flex-1 rounded-xl border border-border bg-popover px-2.5 py-1.5 text-xs outline-none focus:border-primary"
        />
        <button type="submit" className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:opacity-90">
          <Send className="size-3.5" />
        </button>
      </form>
    </aside>
  )
}

export function QuickPhraseWheel({ onSelect }: { onSelect: (phrase: string) => void; phrases?: string[] }) {
  const [wheelPos, setWheelPos] = useState<{ x: number; y: number } | null>(null)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const originRef = useRef<{ x: number; y: number } | null>(null)
  const hoveredRef = useRef<number | null>(null)

  function updateSector(clientX: number, clientY: number) {
    const orig = originRef.current
    if (!orig) return
    const dx = clientX - orig.x
    const dy = clientY - orig.y
    if (Math.hypot(dx, dy) < 26) {
      hoveredRef.current = null
      setHoveredIdx(null)
      return
    }
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI
    let best = 0
    let minDiff = 999
    QUICK_PHRASES.forEach((p, i) => {
      let diff = Math.abs(deg - p.angle)
      if (diff > 180) diff = 360 - diff
      if (diff < minDiff) {
        minDiff = diff
        best = i
      }
    })
    hoveredRef.current = best
    setHoveredIdx(best)
  }

  function handleDown(e: React.PointerEvent<HTMLButtonElement>) {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const cx = Math.min(Math.max(e.clientX, 155), window.innerWidth - 155)
    const cy = Math.min(Math.max(e.clientY, 155), window.innerHeight - 155)
    originRef.current = { x: cx, y: cy }
    hoveredRef.current = null
    setHoveredIdx(null)
    setWheelPos({ x: cx, y: cy })
  }

  function handleMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!originRef.current) return
    updateSector(e.clientX, e.clientY)
  }

  function handleUp() {
    if (!originRef.current) return
    const chosen = hoveredRef.current
    originRef.current = null
    hoveredRef.current = null
    setWheelPos(null)
    setHoveredIdx(null)
    if (chosen !== null) onSelect(QUICK_PHRASES[chosen].text)
  }

  return (
    <>
      <button
        type="button"
        title="Зажми и потяни в сторону нужной фразы"
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        className={cn(
          "relative flex size-10 items-center justify-center rounded-2xl border-2 border-b-4 transition select-none touch-none",
          wheelPos
            ? "scale-110 border-amber-300 bg-amber-400 text-slate-950 shadow-lg"
            : "border-sky-400/70 bg-gradient-to-b from-sky-500 to-blue-700 text-white shadow-md hover:brightness-110",
        )}
      >
        <svg viewBox="0 0 32 32" className="size-6">
          <path d="M5 7C5 5.3 6.3 4 8 4H24C25.7 4 27 5.3 27 7V19C27 20.7 25.7 22 24 22H13L7 27V22H8C6.3 22 5 20.7 5 19V7Z" fill="currentColor" />
          <circle cx="11.5" cy="13" r="1.8" fill="#1e3a8a" />
          <circle cx="16" cy="13" r="1.8" fill="#1e3a8a" />
          <circle cx="20.5" cy="13" r="1.8" fill="#1e3a8a" />
        </svg>
      </button>

      {wheelPos && (
        <div className="pointer-events-none fixed inset-0 z-50">
          <div
            style={{ left: wheelPos.x, top: wheelPos.y, transform: "translate(-50%, -50%)" }}
            className="relative size-72 rounded-full border-2 border-amber-400/70 bg-slate-950/92 shadow-[0_0_40px_rgba(0,0,0,0.85)]"
          >
            <svg viewBox="0 0 288 288" className="absolute inset-0 size-full">
              {QUICK_PHRASES.map((p, i) => {
                const start = ((p.angle - 30) * Math.PI) / 180
                const end = ((p.angle + 30) * Math.PI) / 180
                const rIn = 34
                const rOut = 138
                const x1 = 144 + Math.cos(start) * rIn
                const y1 = 144 + Math.sin(start) * rIn
                const x2 = 144 + Math.cos(start) * rOut
                const y2 = 144 + Math.sin(start) * rOut
                const x3 = 144 + Math.cos(end) * rOut
                const y3 = 144 + Math.sin(end) * rOut
                const x4 = 144 + Math.cos(end) * rIn
                const y4 = 144 + Math.sin(end) * rIn
                const active = hoveredIdx === i
                return (
                  <path
                    key={p.text}
                    d={`M ${x1} ${y1} L ${x2} ${y2} A ${rOut} ${rOut} 0 0 1 ${x3} ${y3} L ${x4} ${y4} A ${rIn} ${rIn} 0 0 0 ${x1} ${y1} Z`}
                    fill={active ? "rgba(245, 158, 11, 0.38)" : "rgba(30, 41, 59, 0.45)"}
                    stroke="rgba(251, 191, 36, 0.35)"
                    strokeWidth="1.5"
                  />
                )
              })}
              <circle cx="144" cy="144" r="32" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-display text-[10px] text-amber-300">
              {hoveredIdx === null ? "Отмена" : "Отпусти"}
            </span>
            {QUICK_PHRASES.map((p, i) => {
              const rad = (p.angle * Math.PI) / 180
              const x = 144 + Math.cos(rad) * 90
              const y = 144 + Math.sin(rad) * 90
              const active = hoveredIdx === i
              return (
                <span
                  key={p.text}
                  style={{ left: x, top: y, transform: "translate(-50%, -50%)" }}
                  className={cn(
                    "absolute w-24 text-center font-display text-xs leading-tight transition-transform",
                    active ? "scale-110 text-amber-300 drop-shadow" : "text-slate-200",
                  )}
                >
                  {p.text}
                </span>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}
