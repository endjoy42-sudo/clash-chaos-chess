'use client'
import { ChevronLeft, ChevronRight, FlaskConical, Pause, Play, SkipBack, SkipForward, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { other } from '@/lib/chaos/board'
import { evaluateRealMove } from '@/lib/chaos/coach'
import { createInitialState } from '@/lib/chaos/engine'
import type { ReplayFrame } from '@/lib/chaos/storage'
import type { Color, GameState, Piece } from '@/lib/chaos/types'
import { cn } from '@/lib/utils'
import { pieceSrc } from './chess-board'
import { CoachKingAvatar } from './cr-avatars'

type Res = ReturnType<typeof evaluateRealMove>

const parseSq = (s: string) => {
  const f = s.charCodeAt(0) - 97, r = Number(s[1]) - 1
  return f < 0 || f > 7 || r < 0 || r > 7 ? -1 : r * 8 + f
}

function simFromText(board: (Piece | null)[], text: string) {
  const next = board.map((p) => (p ? { ...p } : null))
  const m = text.match(/([a-h][1-8])\s*(?:→|->|×|x|-)\s*([a-h][1-8])/)
  if (!m) return { nextBoard: next, move: null }
  const from = parseSq(m[1]), to = parseSq(m[2])
  if (from < 0 || to < 0) return { nextBoard: next, move: null }
  const p = next[from]
  if (p) {
    next[to] = p
    next[from] = null
    if (p.type === 'k' && Math.abs(from - to) === 2) {
      if (to > from) {
        next[from + 1] = next[from + 3]
        next[from + 3] = null
      } else {
        next[from - 1] = next[from - 4]
        next[from - 4] = null
      }
    }
  }
  return { nextBoard: next, move: { from, to } }
}

const CATEGORIES = [
  { key: 'brilliant', label: 'Бриллиант', icon: '💎', cls: 'bg-cyan-400/20 text-cyan-300 border-cyan-400/40' },
  { key: 'great', label: 'Замечательно', icon: '✨', cls: 'bg-sky-400/20 text-sky-300 border-sky-400/40' },
  { key: 'best', label: 'Лучший', icon: '⭐', cls: 'bg-emerald-400/20 text-emerald-300 border-emerald-400/40' },
  { key: 'good', label: 'Отлично', icon: '✔️', cls: 'bg-green-400/20 text-green-300 border-green-400/40' },
  { key: 'mistake', label: 'Ошибка', icon: '❓', cls: 'bg-amber-400/20 text-amber-300 border-amber-400/40' },
  { key: 'blunder', label: 'Зевок', icon: '❌', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
]

function getStepCat(r: Res | undefined) {
  if (!r) return null
  if (r.badge === 'brilliant') return 'brilliant'
  if (r.badge === 'great') {
    return r.label.includes('Отличный') || r.label.includes('Замечательно') ? 'great' : 'good'
  }
  if (r.badge === 'best') return 'best'
  if (r.badge === 'inaccuracy' || (r.badge === 'blunder' && r.label.includes('Ошибка'))) return 'mistake'
  if (r.badge === 'blunder' && r.label.includes('Зевок')) return 'blunder'
  return 'good'
}

export function ReviewDialog({
  open,
  onClose,
  log,
  frames,
  title,
  onOpenInEditor,
}: {
  open: boolean
  onClose: () => void
  log: GameState['log']
  frames?: ReplayFrame[]
  title?: string
  onOpenInEditor?: (board: (Piece | null)[], turn: Color) => void
}) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [evals, setEvals] = useState<Map<number, Res>>(new Map())
  const activeBtnRef = useRef<HTMLButtonElement | null>(null)

  const steps = useMemo(() => {
    let runBoard = createInitialState().board
    let turnGuess: Color = 'w'
    return log.filter((e) => e.tone === 'move').map((entry, idx) => {
      const mover: Color = entry.color ?? turnGuess
      turnGuess = other(mover)
      const frame = frames?.[idx]
      const sim = frame?.board?.length === 64 ? { nextBoard: frame.board, move: frame.lastMove } : simFromText(runBoard, entry.text)
      runBoard = sim.nextBoard
      return { ply: idx + 1, mover, text: entry.text, board: sim.nextBoard, lastMove: sim.move }
    })
  }, [log, frames])

  // Batched evaluation without UI freezes
  useEffect(() => {
    setEvals(new Map())
    if (!open || steps.length === 0) return
    let stop = false
    const runBatchEvaluation = async () => {
      const currentMap = new Map<number, Res>()
      const batchSize = 10
      for (let i = 0; i < steps.length; i++) {
        if (stop) return
        const s = steps[i]
        const prevBoard = i > 0 ? steps[i - 1].board : createInitialState().board
        const dummy = { ...createInitialState(), board: s.board, turn: other(s.mover), halfMove: i + 2 }
        const prevDummy = { ...createInitialState(), board: prevBoard, turn: s.mover, halfMove: i + 1 }
        const res = evaluateRealMove(prevDummy as never, dummy as never, s.mover, s.text, false)
        currentMap.set(s.ply, res)

        if ((i + 1) % batchSize === 0 || i === steps.length - 1) {
          if (!stop) {
            setEvals(new Map(currentMap))
          }
          await new Promise((r) => setTimeout(r, 10))
        }
      }
    }
    runBatchEvaluation()
    return () => { stop = true }
  }, [steps, open])

  useEffect(() => { if (open) { setStep(0); setPlaying(false) } }, [open, steps.length])
  useEffect(() => { activeBtnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }) }, [step])
  useEffect(() => {
    if (!playing || !open) return
    if (step >= steps.length - 1) { setPlaying(false); return }
    const t = setTimeout(() => setStep((s) => Math.min(steps.length - 1, s + 1)), 850)
    return () => clearTimeout(t)
  }, [playing, step, steps.length, open])

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = { brilliant: 0, great: 0, best: 0, good: 0, mistake: 0, blunder: 0 }
    steps.forEach((s) => {
      const r = evals.get(s.ply)
      const cat = getStepCat(r)
      if (cat && counts[cat] !== undefined) {
        counts[cat]++
      }
    })
    return counts
  }, [steps, evals])

  const primaryCat = useMemo(() => {
    const priorityOrder = ['brilliant', 'great', 'blunder', 'mistake', 'best', 'good']
    for (const cat of priorityOrder) {
      if ((catCounts[cat] || 0) > 0) return cat
    }
    return null
  }, [catCounts])

  const handleCatClick = (catKey: string) => {
    if ((catCounts[catKey] || 0) === 0) return
    const matchingIndices: number[] = []
    steps.forEach((s, idx) => {
      const r = evals.get(s.ply)
      if (getStepCat(r) === catKey) {
        matchingIndices.push(idx)
      }
    })
    if (matchingIndices.length === 0) return
    let nextIdx = matchingIndices.find((idx) => idx > step)
    if (nextIdx === undefined) {
      nextIdx = matchingIndices[0]
    }
    setPlaying(false)
    setStep(nextIdx)
  }

  if (!open) return null
  const cur = steps[step]
  const res = cur ? evals.get(cur.ply) : undefined
  const board = cur?.board ?? createInitialState().board
  const evalScore = res?.evalScore ?? 0
  const whitePct = Math.round(((evalScore + 10) / 20) * 100)
  const accOf = (c: Color) => { const a = steps.filter((g) => g.mover === c).map((g) => evals.get(g.ply)).filter(Boolean) as Res[]; return a.length ? Math.round(a.reduce((t, g) => t + g.accuracyPct, 0) / a.length) : 100 }
  const wAcc = accOf('w'), bAcc = accOf('b')
  const dotCls: Record<string, string> = { brilliant: 'bg-cyan-400', great: 'bg-sky-400', best: 'bg-emerald-400', inaccuracy: 'bg-amber-400', blunder: 'bg-rose-500' }

  return (
    <section className="fixed inset-0 z-50 flex flex-col bg-background">
      <header className="tma-safe-top flex items-center justify-between border-b-2 border-border bg-popover px-3 pb-2 lg:pt-3">
        <span className="flex min-w-0 items-center gap-2">
          <Sparkles className="size-4 shrink-0 text-cyan-400" />
          <span className="truncate">
            <h2 className="truncate font-display text-sm leading-none sm:text-base">Разбор партии</h2>
            <small className="block truncate text-[11px] text-muted-foreground">{title ?? 'Анализ'} · ⚪ {wAcc}% / ⚫ {bAcc}%{evals.size < steps.length ? ` · анализ ${evals.size}/${steps.length}` : ''}</small>
          </span>
        </span>
        <Button variant="outline" size="sm" className="h-8 shrink-0" onClick={onClose}><X className="size-4" /></Button>
      </header>
      <ul className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-border bg-popover/60 px-3 py-1.5">
        {steps.map((g, idx) => { const r = evals.get(g.ply); return (
          <li key={g.ply} className="shrink-0">
            <button ref={step === idx ? activeBtnRef : null} type="button" onClick={() => { setPlaying(false); setStep(idx) }} className={cn('flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs transition', step === idx ? 'border-primary bg-primary/20 font-bold text-foreground' : 'border-border/70 bg-card/70 text-muted-foreground')}>
              <span className={cn('size-2 rounded-full', r ? dotCls[r.badge] : 'bg-slate-500 animate-pulse')} />
              <span className="font-mono text-[11px]">{g.ply}.</span>
              <span className="max-w-[96px] truncate">{g.text}</span>
            </button>
          </li>
        ) })}
      </ul>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-between gap-2 overflow-y-auto px-3 py-2">
        <article className="flex items-center gap-2.5 rounded-xl border border-primary/50 bg-card px-3 py-2">
          <CoachKingAvatar mood={res?.mood ?? 'happy'} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <strong className="truncate font-display text-xs text-primary sm:text-sm">{cur ? `#${cur.ply} ${res?.label ?? 'Считаем...'}` : 'Нет ходов'}</strong>
              <small className="rounded bg-popover px-1.5 py-0.5 font-mono text-[11px] font-bold">{evalScore > 0 ? `+${evalScore.toFixed(1)}` : evalScore.toFixed(1)}</small>
            </span>
            <p className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">{res?.comment ?? (cur ? 'Тренер анализирует позицию...' : 'Сыграйте партию для разбора.')}</p>
          </span>
        </article>

        {/* Interactive summary panel */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-border bg-card/80 p-2">
          {CATEGORIES.map((cat) => {
            const count = catCounts[cat.key] || 0
            const isPrimary = primaryCat === cat.key
            return (
              <button
                key={cat.key}
                type="button"
                disabled={count === 0}
                onClick={() => handleCatClick(cat.key)}
                className={cn(
                  'flex items-center gap-1 rounded-lg border px-2 py-1 text-xs transition',
                  count === 0 ? 'opacity-40 cursor-not-allowed border-border/40 bg-card/30' : 'cursor-pointer hover:opacity-90',
                  cat.cls,
                  isPrimary && 'ring-2 ring-primary font-bold'
                )}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                <span className="ml-0.5 rounded bg-background/60 px-1 font-mono text-[10px] font-bold">{count}</span>
              </button>
            )
          })}
        </div>

        <section className="mx-auto flex w-full max-w-[min(100vw-24px,460px)] items-stretch gap-2">
          <span className="flex w-3.5 flex-col justify-end overflow-hidden rounded border border-border bg-slate-900">
            <span style={{ height: `${whitePct}%` }} className="w-full bg-board-light transition-all duration-300" />
          </span>
          <span className="grid aspect-square flex-1 grid-cols-8 grid-rows-8 overflow-hidden rounded-xl border-2 border-border shadow-xl">
            {Array.from({ length: 64 }, (_, i) => {
              const rank = 7 - Math.floor(i / 8), file = i % 8, sq = rank * 8 + file, p = board[sq]
              const light = (file + rank) % 2 === 1
              const isLast = cur?.lastMove && (cur.lastMove.from === sq || cur.lastMove.to === sq)
              return (
                <span key={sq} className={cn('relative flex items-center justify-center', light ? 'bg-board-light' : 'bg-board-dark')}>
                  {isLast && <span className="absolute inset-0 bg-primary/55" />}
                  {p && <img src={pieceSrc(p)} alt="" className="relative z-10 size-[88%]" />}
                </span>
              )
            })}
          </span>
        </section>
        <footer className="tma-safe-bottom flex flex-wrap items-center justify-between gap-1.5 rounded-2xl border-2 border-border bg-card p-2">
          <Button size="sm" variant="outline" className="h-9 px-2.5" disabled={step <= 0} onClick={() => { setPlaying(false); setStep(0) }}><SkipBack className="size-4" /></Button>
          <Button size="sm" variant="outline" className="h-9 px-2.5" disabled={step <= 0} onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)) }}><ChevronLeft className="size-4" /></Button>
          <Button size="sm" className="h-9 min-w-28 font-display" disabled={!steps.length} onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}{playing ? 'Пауза' : 'Автоплей'}
          </Button>
          <Button size="sm" variant="outline" className="h-9 px-2.5" disabled={step >= steps.length - 1} onClick={() => { setPlaying(false); setStep((s) => Math.min(steps.length - 1, s + 1)) }}><ChevronRight className="size-4" /></Button>
          <Button size="sm" variant="outline" className="h-9 px-2.5" disabled={step >= steps.length - 1} onClick={() => { setPlaying(false); setStep(Math.max(0, steps.length - 1)) }}><SkipForward className="size-4" /></Button>
          {onOpenInEditor && <Button size="sm" variant="secondary" className="h-9 gap-1 px-2.5 font-display text-xs text-chaos" onClick={() => { const nextTurn: Color = cur?.mover === 'w' ? 'b' : 'w'; onClose(); onOpenInEditor(board, nextTurn) }}><FlaskConical className="size-3.5" />Редактор</Button>}
        </footer>
      </main>
    </section>
  )
}
