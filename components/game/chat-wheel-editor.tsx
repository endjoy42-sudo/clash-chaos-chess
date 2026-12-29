'use client'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const ANGLES = [-90, -30, 30, 90, 150, -150]
export const DEF_SLOTS = ['Удачи! 🍀', 'Отличный ход! 👏', 'Ну и ну! 😲', 'Хорошая игра! 🤝', 'Спасибо! 👑', 'Упс! 😅']
export const ALL_PHRASES = [
  'Ой', '?', 'Так и было задумано', 'Bruh', 'Это реально ?',
  'Походу, это гг', 'EZ', 'Wasted', 'GGWP', 'Watch demo',
  ...DEF_SLOTS,
]

interface DragItem { text: string; fromSlot: number | null; x: number; y: number }

export function ChatWheelEditor({ slots, onChange }: { slots: string[]; onChange: (next: string[]) => void }) {
  const [drag, setDrag] = useState<DragItem | null>(null)
  const [hoverSlot, setHoverSlot] = useState<number | null>(null)
  const [hoverPool, setHoverPool] = useState(false)
  const [popSlot, setPopSlot] = useState<number | null>(null)

  const wheelRef = useRef<HTMLDivElement>(null)
  const poolRef = useRef<HTMLDivElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<DragItem | null>(null)
  const hoverSlotRef = useRef<number | null>(null)
  const hoverPoolRef = useRef(false)
  const slotsRef = useRef(slots)
  slotsRef.current = slots

  useEffect(() => {
    if (!drag) return
    const onMove = (x: number, y: number) => {
      if (ghostRef.current) {
        ghostRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      }
      const wRect = wheelRef.current?.getBoundingClientRect()
      if (wRect) {
        const cx = wRect.left + wRect.width / 2
        const cy = wRect.top + wRect.height / 2
        const dist = Math.hypot(x - cx, y - cy)
        if (dist >= 22 && dist <= wRect.width * 0.56) {
          const deg = (Math.atan2(y - cy, x - cx) * 180) / Math.PI
          let best = 0, minDiff = 999
          ANGLES.forEach((a, i) => {
            let d = Math.abs(deg - a)
            if (d > 180) d = 360 - d
            if (d < minDiff) { minDiff = d; best = i }
          })
          if (hoverSlotRef.current !== best) { hoverSlotRef.current = best; setHoverSlot(best) }
          if (hoverPoolRef.current) { hoverPoolRef.current = false; setHoverPool(false) }
          return
        }
      }
      if (hoverSlotRef.current !== null) { hoverSlotRef.current = null; setHoverSlot(null) }
      const pRect = poolRef.current?.getBoundingClientRect()
      const inPool = Boolean(pRect && x >= pRect.left - 12 && x <= pRect.right + 12 && y >= pRect.top - 12 && y <= pRect.bottom + 12)
      if (hoverPoolRef.current !== inPool) { hoverPoolRef.current = inPool; setHoverPool(inPool) }
    }
    const onUp = () => {
      const d = dragRef.current, targetSlot = hoverSlotRef.current, toPool = hoverPoolRef.current
      if (d) {
        const next = [...slotsRef.current]
        if (targetSlot !== null) {
          if (d.fromSlot !== null) next[d.fromSlot] = next[targetSlot]
          next[targetSlot] = d.text
          onChange(next)
          setPopSlot(targetSlot)
          setTimeout(() => setPopSlot(null), 320)
        } else if (toPool && d.fromSlot !== null) {
          next[d.fromSlot] = ''
          onChange(next)
        }
      }
      dragRef.current = null; hoverSlotRef.current = null; hoverPoolRef.current = false
      setDrag(null); setHoverSlot(null); setHoverPool(false)
    }
    const pm = (e: PointerEvent) => onMove(e.clientX, e.clientY)
    const tm = (e: TouchEvent) => { if (e.touches[0]) { e.preventDefault(); onMove(e.touches[0].clientX, e.touches[0].clientY) } }
    window.addEventListener('pointermove', pm)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('touchmove', tm, { passive: false })
    window.addEventListener('touchend', onUp)
    return () => {
      window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', onUp)
      window.removeEventListener('touchmove', tm); window.removeEventListener('touchend', onUp)
    }
  }, [drag !== null, onChange])

  function startLift(clientX: number, clientY: number, text: string, fromSlot: number | null) {
    const item = { text, fromSlot, x: clientX, y: clientY }
    dragRef.current = item
    setDrag(item)
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-400/40 bg-popover/70 p-3 select-none">
      <div ref={wheelRef} className="relative size-64 rounded-full border-2 border-amber-400/70 bg-slate-950/92 shadow-xl">
        <svg viewBox="0 0 256 256" className="pointer-events-none absolute inset-0 size-full">
          {ANGLES.map((a, i) => {
            const s = ((a - 30) * Math.PI) / 180, e = ((a + 30) * Math.PI) / 180
            const active = hoverSlot === i
            return (
              <path
                key={i}
                d={`M ${128 + Math.cos(s)*30} ${128 + Math.sin(s)*30} L ${128 + Math.cos(s)*122} ${128 + Math.sin(s)*122} A 122 122 0 0 1 ${128 + Math.cos(e)*122} ${128 + Math.sin(e)*122} L ${128 + Math.cos(e)*30} ${128 + Math.sin(e)*30} A 30 30 0 0 0 ${128 + Math.cos(s)*30} ${128 + Math.sin(s)*30} Z`}
                fill={active ? 'rgba(245, 158, 11, 0.38)' : drag ? 'rgba(245, 158, 11, 0.12)' : 'rgba(30, 41, 59, 0.45)'}
                stroke={active ? '#fbbf24' : 'rgba(251, 191, 36, 0.35)'}
                strokeWidth={active ? '2.5' : '1.5'}
              />
            )
          })}
          <circle cx="128" cy="128" r="28" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
        </svg>
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[10px] text-amber-300">Чат</span>
        {ANGLES.map((a, i) => {
          const r = (a * Math.PI) / 180, val = slots[i], isLifted = drag?.fromSlot === i
          return (
            <div
              key={i}
              onTouchStart={(e) => { if (val && e.touches[0]) startLift(e.touches[0].clientX, e.touches[0].clientY, val, i) }}
              onPointerDown={(e) => { if (val && e.pointerType === 'mouse') startLift(e.clientX, e.clientY, val, i) }}
              style={{ left: 128 + Math.cos(r) * 80, top: 128 + Math.sin(r) * 80, transform: 'translate(-50%, -50%)' }}
              className={cn(
                'absolute w-22 touch-none rounded-lg px-1 py-1 text-center font-display text-[10.5px] leading-tight transition-colors duration-150',
                popSlot === i && 'animate-chaos-pop text-amber-300',
                hoverSlot === i ? 'text-amber-200' : val ? 'cursor-grab text-slate-100' : 'border border-dashed border-amber-400/40 text-amber-400/50',
                isLifted && 'opacity-25',
              )}
            >
              {val || '+ пазл'}
            </div>
          )
        })}
      </div>

      <p className="text-center text-[10.5px] text-muted-foreground">
        Зажми фразу и перетащи в нужный сектор колеса как пазл:
      </p>

      <div
        ref={poolRef}
        className={cn(
          'flex min-h-[48px] w-full flex-wrap justify-center gap-1.5 rounded-xl border p-2 transition-colors',
          hoverPool && drag?.fromSlot !== null ? 'border-amber-400 bg-amber-500/15' : 'border-dashed border-amber-400/35 bg-slate-950/40',
        )}
      >
        {ALL_PHRASES.filter((p) => !slots.includes(p)).map((p) => {
          const isLifted = drag?.text === p && drag.fromSlot === null
          return (
            <div
              key={p}
              onTouchStart={(e) => { if (e.touches[0]) startLift(e.touches[0].clientX, e.touches[0].clientY, p, null) }}
              onPointerDown={(e) => { if (e.pointerType === 'mouse') startLift(e.clientX, e.clientY, p, null) }}
              className={cn(
                'cursor-grab touch-none rounded-xl border-2 border-amber-500/55 bg-slate-800/95 px-2.5 py-1.5 font-display text-[11px] text-slate-100 transition-opacity hover:border-amber-400',
                isLifted && 'opacity-25',
              )}
            >
              {p}
            </div>
          )
        })}
      </div>

      {drag && (
        <div
          ref={ghostRef}
          style={{ left: 0, top: 0, transform: `translate3d(${drag.x}px, ${drag.y}px, 0) translate(-50%, -50%)`, willChange: 'transform' }}
          className="pointer-events-none fixed z-[100] w-24 rounded-xl border-2 border-amber-400 bg-slate-900/95 px-1.5 py-1 text-center font-display text-[10.5px] leading-tight text-amber-200 shadow-lg"
        >
          {drag.text}
        </div>
      )}
    </div>
  )
}
