'use client'
import { MessageCircle, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export interface ChatLine { id: string; from: 'me' | 'opp'; author: string; text: string; isQuick?: boolean }
export const DEFAULT_QUICK_PHRASES = ['Удачи! 🍀', 'Отличный ход! 👏', 'Ну и ну! 😲', 'Хорошая игра! 🤝', 'Спасибо! 👑', 'Упс! 😅']
const ANGLES = [-90, -30, 30, 90, 150, -150]

export function MatchChatPanel({ messages, onSend, className }: { messages: ChatLine[]; onSend: (text: string, isQuick?: boolean) => void; className?: string }) {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(() => { bottomRef.current?.scrollIntoView({ block: 'nearest' }) }, [messages.length])
  function submit(e: React.FormEvent) { e.preventDefault(); const c = input.trim(); if (!c) return; onSend(c, false); setInput('') }
  return (
    <aside className={cn('flex flex-col rounded-2xl border-2 border-border bg-card/95 p-3 shadow-lg', className)}>
      <header className="mb-2 flex items-center gap-1.5 border-b border-border/70 pb-1.5 font-display text-xs text-muted-foreground"><MessageCircle className="size-3.5 text-primary" />Чат партии</header>
      <div className="min-h-[100px] flex-1 space-y-1.5 overflow-y-auto pr-1 text-xs">
        {messages.length === 0 ? <p className="py-4 text-center text-[11px] text-muted-foreground">Напиши сопернику или отправь фразу справа →</p> : messages.map((m) => (
          <div key={m.id} className={cn('flex flex-col', m.from === 'me' ? 'items-end' : 'items-start')}>
            <span className="mb-0.5 text-[10px] text-muted-foreground">{m.author}</span>
            <span className={cn('max-w-[90%] rounded-xl px-2.5 py-1 leading-snug break-words', m.from === 'me' ? (m.isQuick ? 'border border-amber-400/50 bg-amber-500/20 font-display text-amber-200' : 'bg-primary text-primary-foreground') : (m.isQuick ? 'border border-sky-400/50 bg-sky-500/20 font-display text-sky-200' : 'bg-popover text-foreground'))}>{m.text}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={submit} className="mt-2 flex gap-1.5">
        <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={120} placeholder="Сообщение..." className="min-w-0 flex-1 rounded-xl border border-border bg-popover px-2.5 py-1.5 text-xs outline-none focus:border-primary" />
        <button type="submit" className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Send className="size-3.5" /></button>
      </form>
    </aside>
  )
}

export function QuickPhraseWheel({ onSelect, phrases = DEFAULT_QUICK_PHRASES }: { onSelect: (phrase: string) => void; phrases?: string[] }) {
  const [wheelPos, setWheelPos] = useState<{ x: number; y: number } | null>(null)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [cancelHover, setCancelHover] = useState(false)
  const originRef = useRef<{ x: number; y: number } | null>(null)
  const hoveredRef = useRef<number | null>(null)
  const cancelRef = useRef(false)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  const slots = Array.from({ length: 6 }, (_, i) => ({ text: phrases[i] ?? '', angle: ANGLES[i] }))
  const slotsRef = useRef(slots)
  slotsRef.current = slots

  useEffect(() => {
    if (!wheelPos) return
    const track = (clientX: number, clientY: number) => {
      const orig = originRef.current
      if (!orig) return
      if (Math.hypot(clientX - (orig.x + 112), clientY - (orig.y - 135)) <= 40) {
        hoveredRef.current = null; cancelRef.current = true; setHoveredIdx(null); setCancelHover(true); return
      }
      cancelRef.current = false; setCancelHover(false)
      const dx = clientX - orig.x, dy = clientY - orig.y
      if (Math.hypot(dx, dy) < 28) { hoveredRef.current = null; setHoveredIdx(null); return }
      const deg = (Math.atan2(dy, dx) * 180) / Math.PI
      let best = 0, minDiff = 999
      slotsRef.current.forEach((p, i) => {
        let diff = Math.abs(deg - p.angle)
        if (diff > 180) diff = 360 - diff
        if (diff < minDiff) { minDiff = diff; best = i }
      })
      hoveredRef.current = best; setHoveredIdx(best)
    }
    const finish = () => {
      if (!originRef.current) return
      const chosen = hoveredRef.current, canceled = cancelRef.current
      originRef.current = null; hoveredRef.current = null; cancelRef.current = false
      setWheelPos(null); setHoveredIdx(null); setCancelHover(false)
      if (!canceled && chosen !== null && slotsRef.current[chosen]?.text) onSelectRef.current(slotsRef.current[chosen].text)
    }
    const onPM = (e: PointerEvent) => track(e.clientX, e.clientY)
    const onTM = (e: TouchEvent) => { if (e.touches[0]) { e.preventDefault(); track(e.touches[0].clientX, e.touches[0].clientY) } }
    window.addEventListener('pointermove', onPM)
    window.addEventListener('pointerup', finish)
    window.addEventListener('touchmove', onTM, { passive: false })
    window.addEventListener('touchend', finish)
    return () => {
      window.removeEventListener('pointermove', onPM)
      window.removeEventListener('pointerup', finish)
      window.removeEventListener('touchmove', onTM)
      window.removeEventListener('touchend', finish)
    }
  }, [wheelPos])

  function openAt(clientX: number, clientY: number) {
    if (originRef.current) return
    const cx = Math.min(Math.max(clientX, 155), window.innerWidth - 155)
    const cy = Math.min(Math.max(clientY, 185), window.innerHeight - 155)
    originRef.current = { x: cx, y: cy }
    hoveredRef.current = null; cancelRef.current = false
    setHoveredIdx(null); setCancelHover(false); setWheelPos({ x: cx, y: cy })
  }

  return (
    <>
      <button type="button" onContextMenu={(e) => e.preventDefault()} onTouchStart={(e) => { if (e.touches[0]) openAt(e.touches[0].clientX, e.touches[0].clientY) }} onPointerDown={(e) => { if (e.pointerType === 'mouse') openAt(e.clientX, e.clientY) }} className={cn('relative flex size-10 shrink-0 items-center justify-center rounded-2xl border-2 border-b-4 transition select-none touch-none', wheelPos ? 'scale-110 border-amber-300 bg-amber-400 text-slate-950 shadow-lg' : 'border-sky-400/80 bg-gradient-to-b from-sky-500 to-blue-700 text-white shadow-md')}>
        <svg viewBox="0 0 32 32" className="size-6"><path d="M5 7C5 5.3 6.3 4 8 4H24C25.7 4 27 5.3 27 7V19C27 20.7 25.7 22 24 22H13L7 27V22H8C6.3 22 5 20.7 5 19V7Z" fill="currentColor" /><circle cx="11.5" cy="13" r="1.8" fill="#1e3a8a" /><circle cx="16" cy="13" r="1.8" fill="#1e3a8a" /><circle cx="20.5" cy="13" r="1.8" fill="#1e3a8a" /></svg>
      </button>
      {wheelPos && (
        <div className="pointer-events-none fixed inset-0 z-50">
          <div style={{ left: wheelPos.x + 112, top: wheelPos.y - 135, transform: 'translate(-50%, -50%)' }} className={cn('absolute z-10 flex size-14 items-center justify-center rounded-full border-2 shadow-[0_0_25px_rgba(0,0,0,0.85)] transition-transform', cancelHover ? 'scale-115 border-amber-300 bg-amber-500/35 text-amber-200' : 'border-amber-400/70 bg-slate-950/92 text-amber-300')}>
            <span className="font-display text-xl leading-none">✕</span>
          </div>
          <div style={{ left: wheelPos.x, top: wheelPos.y, transform: 'translate(-50%, -50%)' }} className="relative size-72 rounded-full border-2 border-amber-400/70 bg-slate-950/92 shadow-[0_0_40px_rgba(0,0,0,0.85)]">
            <svg viewBox="0 0 288 288" className="absolute inset-0 size-full">
              {slots.map((p, i) => {
                const s = ((p.angle - 30) * Math.PI) / 180, e = ((p.angle + 30) * Math.PI) / 180
                return <path key={i} d={`M ${144 + Math.cos(s)*34} ${144 + Math.sin(s)*34} L ${144 + Math.cos(s)*138} ${144 + Math.sin(s)*138} A 138 138 0 0 1 ${144 + Math.cos(e)*138} ${144 + Math.sin(e)*138} L ${144 + Math.cos(e)*34} ${144 + Math.sin(e)*34} A 34 34 0 0 0 ${144 + Math.cos(s)*34} ${144 + Math.sin(s)*34} Z`} fill={hoveredIdx === i && p.text ? 'rgba(245, 158, 11, 0.38)' : 'rgba(30, 41, 59, 0.45)'} stroke="rgba(251, 191, 36, 0.35)" strokeWidth="1.5" />
              })}
              <circle cx="144" cy="144" r="32" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-display text-[10px] text-amber-300">{cancelHover ? 'Отмена' : hoveredIdx === null ? 'Отмена' : 'Отпусти'}</span>
            {slots.map((p, i) => {
              const rad = (p.angle * Math.PI) / 180
              return <span key={i} style={{ left: 144 + Math.cos(rad) * 90, top: 144 + Math.sin(rad) * 90, transform: 'translate(-50%, -50%)' }} className={cn('absolute w-24 text-center font-display text-xs leading-tight transition-transform', hoveredIdx === i && p.text ? 'scale-110 text-amber-300 drop-shadow' : 'text-slate-200')}>{p.text || '—'}</span>
            })}
          </div>
        </div>
      )}
    </>
  )
}
