'use client'
import { EmperorHalo } from './emperor-halo'

import { Bomb as BombIcon } from 'lucide-react'
import { type BoardArrow, BoardArrowsOverlay } from './board-arrows'
import { memo, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { COLOR_NAME, FILES, fileOf, isActive, PIECE_NAME, rankOf, sqName } from '@/lib/chaos/board'
import { isPromotionMove } from '@/lib/chaos/engine'
import { loadSettings } from '@/lib/chaos/settings'
import type { Color, GameMove, GameState, Piece, PieceType } from '@/lib/chaos/types'
import { cn } from '@/lib/utils'

export interface Premove {
  from: number
  to: number
}

interface ChessBoardProps {
  state: GameState
  moves: GameMove[]
  cardTargets: number[] | null
  cardSelection: number[]
  checkSq: number | null
  flipped: boolean
  canPremove?: boolean
  myColor?: Color
autoQueen?: boolean
  premove?: Premove | null
  onPremoveChange?: (pm: Premove | null) => void
  onMove: (move: GameMove) => void
  onCardTarget: (sq: number) => void
  overlay?: ReactNode
}

interface DragState {
  sq: number
  x: number
  y: number
  startX: number
  startY: number
  moved: boolean
}

const PROMO: PieceType[] = ['q', 'r', 'b', 'n']

export const pieceSrc = (p: Pick<Piece, 'color' | 'type'>) => `/pieces/${p.color}${p.type.toUpperCase()}.svg`

export const ChessBoard = memo(function ChessBoard({
  boardTheme = 'classic',
  pieceSkin = 'classic',
  state,
  moves,
  cardTargets,
  cardSelection,
  checkSq,
  flipped,
  canPremove = false,
  myColor = 'w',
autoQueen = false,
  premove = null,
  onPremoveChange,
  onMove,
  onCardTarget,
  overlay,
}: ChessBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null)
  const dragPieceRef = useRef<HTMLImageElement>(null)
  const skipNextGlideRef = useRef(false)
  const animatedPlyRef = useRef<number>(-1)
  const [selected, setSelected] = useState<number | null>(null)
  const [preSel, setPreSel] = useState<number | null>(null)
  const [drag, setDrag] = useState<DragState | null>(null)
  const isFrozen = boardTheme === 'frozen';
  const [promo, setPromo] = useState<{ from: number; to: number } | null>(null)
  const [arrows, setArrows] = useState<BoardArrow[]>([])
  const [highlights, setHighlights] = useState<Map<number, string>>(new Map())
  const [arrowDraft, setArrowDraft] = useState<BoardArrow | null>(null)
  const h = state.halfMove
  const shouldGlide = state.lastMove !== null && animatedPlyRef.current !== state.halfMove && !skipNextGlideRef.current
  useEffect(() => {
    animatedPlyRef.current = state.halfMove
    skipNextGlideRef.current = false
  }, [state.halfMove])

  useEffect(() => {
    if (!canPremove) setPreSel(null)
  }, [canPremove])

  const movesFrom = useMemo(() => {
    const map = new Map<number, GameMove[]>()
    for (const m of moves) map.set(m.from, [...(map.get(m.from) ?? []), m])
    return map
  }, [moves])

  const activeSel = selected !== null && movesFrom.has(selected) && !cardTargets ? selected : null
  const dests = useMemo(() => new Set((activeSel !== null ? movesFrom.get(activeSel) : [])?.map((m) => m.to)), [activeSel, movesFrom])
  const bombs = useMemo(() => new Map(state.bombs.map((b) => [b.sq, b])), [state.bombs])
  const puddles = useMemo(() => new Map(state.puddles.map((p) => [p.sq, p])), [state.puddles])
  const bungeeSet = useMemo(() => new Set((state.bungeeMarks ?? []).map((m) => m.sq)), [state.bungeeMarks])
  const buffedId = state.ts.buff?.pieceId ?? state.ts.currentBonus?.restrictPieceId ?? null

  function tryMove(from: number, to: number) {
    if (canPremove && onPremoveChange) {
      const p = state.board[from]
      if (p && p.color === myColor && from !== to) {
        onPremoveChange({ from, to })
        setPreSel(null)
        return true
      }
      return false
    }
    const cands = (movesFrom.get(from) ?? []).filter((m) => m.to === to)
    if (!cands.length) return false
    if (autoQueen) { const q = cands.find((m) => m.promotion === 'q'); if (q) { onMove(q); setSelected(null); return true } }
if (autoQueen && cands.some((m) => m.promotion)) {
onMove(cands.find((m) => m.promotion === 'q') ?? cands[0])
} else if (cands.some((m) => m.promotion) || (isPromotionMove(state, from, to) && cands.length > 1)) {
      setPromo({ from, to })
    } else {
      onMove(cands[0])
    }
    setSelected(null)
    return true
  }

  function squareFromPoint(x: number, y: number): number | null {
    const rect = boardRef.current?.getBoundingClientRect()
    if (!rect) return null
    const col = Math.floor(((x - rect.left) / rect.width) * 8)
    const row = Math.floor(((y - rect.top) / rect.height) * 8)
    if (col < 0 || col > 7 || row < 0 || row > 7) return null
    const file = flipped ? 7 - col : col
    const rank = flipped ? row : 7 - row
    return rank * 8 + file
  }

  const dragRef = useRef(drag)
  dragRef.current = drag
  const tryMoveRef = useRef(tryMove)
  tryMoveRef.current = tryMove

  const trailRefs = useRef<(HTMLDivElement | null)[]>([])
  const trailRef = useRef<{ x: number; y: number }[]>([])
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)
  const isDragging = drag !== null && drag.moved
  const [isCollapsing, setIsCollapsing] = useState(false)
  const collapsePosRef = useRef<{ x: number; y: number } | null>(null)
  const lastDragPieceRef = useRef<Piece | null>(null)
  const curSettings = loadSettings()
  const sandevistanEnabled = curSettings.sandevistan !== false
  const trailStyle = curSettings.trailStyle ?? 'crimson'
  const isCrimson = trailStyle === 'crimson'
  const isPucci = trailStyle === 'pucci'
  const isEmperor = sandevistanEnabled && trailStyle === 'emperor'
  const isGravity = sandevistanEnabled && trailStyle === 'gravity'
  const cellPieceRefs = useRef<(HTMLDivElement | null)[]>([])
  const vortexRef = useRef<HTMLDivElement>(null)

  const currentDragPiece = drag?.moved ? state.board[drag.sq] : null
  if (currentDragPiece) {
    lastDragPieceRef.current = currentDragPiece
  }
  const activeDragPiece = currentDragPiece || (isCollapsing ? lastDragPieceRef.current : null)

  const prevDragRef = useRef(drag)
  useEffect(() => {
    const prev = prevDragRef.current
    prevDragRef.current = drag
    if (prev?.moved && !drag && sandevistanEnabled) {
      setIsCollapsing(true)
      collapsePosRef.current = lastPosRef.current || { x: prev.x, y: prev.y }
    } else if (drag?.moved) {
      setIsCollapsing(false)
    }
  }, [drag, sandevistanEnabled])

  useEffect(() => {
    if (!sandevistanEnabled || (!isDragging && !isCollapsing)) {
      if (!isCollapsing) {
        trailRef.current = []
      }
      return
    }

    const cur = drag ? { x: drag.x, y: drag.y } : collapsePosRef.current
    if (!cur) return
    lastPosRef.current = cur

    if (trailRef.current.length === 0) {
      trailRef.current = Array.from({ length: 9 }, () => ({ x: cur.x, y: cur.y }))
    }

    let animId: number
    let lastTime = performance.now()
    const updateTrail = (now: number) => {
      const dt = Math.min(50, now - lastTime)
      lastTime = now

      const targetPos = drag ? { x: drag.x, y: drag.y } : collapsePosRef.current
      if (!targetPos) return
      lastPosRef.current = targetPos

      const trail = trailRef.current
      if (isCrimson) {
        const stepDist = Math.max(24, sqSize * 0.45)
        if (!isCollapsing) {
          const head = trail[0]
          if (Math.hypot(targetPos.x - head.x, targetPos.y - head.y) >= stepDist) {
            for (let i = trail.length - 1; i > 0; i--) trail[i] = { ...trail[i - 1] }
            trail[0] = { x: targetPos.x, y: targetPos.y }
          }
          for (let i = 0; i < trail.length; i++) {
            const el = trailRefs.current[i]
            if (el) {
              el.style.opacity = String(Math.max(0, 0.72 - i * 0.08))
              el.style.transform = `translate3d(${trail[i].x}px, ${trail[i].y}px, 0) translate(-50%, -50%) scale(${1 - i * 0.015})`
            }
          }
        } else {
          let anyVisible = false
          for (let i = 0; i < trail.length; i++) {
            const el = trailRefs.current[i]
            if (!el) continue
            const nextOp = Math.max(0, parseFloat(el.style.opacity || '0.6') - dt * 0.0045)
            el.style.opacity = String(nextOp)
            const glitchX = (i % 2 === 0 ? 1 : -1) * (1 - nextOp) * 7
            el.style.transform = `translate3d(${trail[i].x + glitchX}px, ${trail[i].y}px, 0) translate(-50%, -50%)`
            if (nextOp > 0.02) anyVisible = true
          }
          if (!anyVisible) { setIsCollapsing(false); trailRef.current = []; return }
        }
        animId = requestAnimationFrame(updateTrail)
        return
      }

      let prev = targetPos
      let maxDist = 0
      const speedDiv = isPucci ? (isCollapsing ? 14 : 26) : (isCollapsing ? 22 : 55)

      for (let i = 0; i < trail.length; i++) {
        const target = prev
        const current = trail[i]
        const alpha = 1 - Math.exp(-dt / speedDiv)
        current.x += (target.x - current.x) * alpha
        current.y += (target.y - current.y) * alpha
        maxDist = Math.max(maxDist, Math.hypot(target.x - current.x, target.y - current.y))
        prev = { x: current.x, y: current.y }

        const el = trailRefs.current[i]
        if (el) {
          el.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`
        }
      }

      if (isCollapsing && maxDist < 1.0) {
        const finalPos = lastPosRef.current || targetPos
        for (let i = 0; i < trail.length; i++) {
          trail[i].x = finalPos.x
          trail[i].y = finalPos.y
          const el = trailRefs.current[i]
          if (el) {
            el.style.transform = `translate3d(${finalPos.x}px, ${finalPos.y}px, 0) translate(-50%, -50%)`
          }
        }
        setIsCollapsing(false)
        trailRef.current = []
        return
      }

      animId = requestAnimationFrame(updateTrail)
    }

    animId = requestAnimationFrame(updateTrail)
    return () => cancelAnimationFrame(animId)
  }, [isDragging, isCollapsing, sandevistanEnabled, drag])

  useEffect(() => {
    if (!isGravity) return
    if (!isDragging) {
      for (let i = 0; i < 64; i++) {
        const el = cellPieceRefs.current[i]
        if (el) el.style.transform = ''
      }
      return
    }
    let rafId: number
    const tick = () => {
      const d = dragRef.current
      const bRect = boardRef.current?.getBoundingClientRect()
      if (d && d.moved && bRect) {
        const cellW = bRect.width / 8
        const maxR = cellW * 1.35
        if (vortexRef.current) {
          vortexRef.current.style.transform = `translate3d(${d.x}px, ${d.y}px, 0) translate(-50%, -50%)`
        }
        for (let sq = 0; sq < 64; sq++) {
          const el = cellPieceRefs.current[sq]
          if (!el) continue
          if (sq === d.sq) { el.style.transform = ''; continue }
          const f = fileOf(sq)
          const r = rankOf(sq)
          const col = flipped ? 7 - f : f
          const row = flipped ? r : 7 - r
          const cx = bRect.left + (col + 0.5) * cellW
          const cy = bRect.top + (row + 0.5) * cellW
          const dx = cx - d.x
          const dy = cy - d.y
          const dist = Math.hypot(dx, dy)
          if (dist < maxR && dist > 1) {
            const force = Math.pow(1 - dist / maxR, 1.4)
            const push = force * (cellW * 0.22)
            const nx = dx / dist
            const ny = dy / dist
            const jitterX = (Math.random() - 0.5) * 4 * force
            const jitterY = (Math.random() - 0.5) * 4 * force
            const rot = nx * 12 * force
            el.style.transform = `translate3d(${nx * push + jitterX}px, ${ny * push + jitterY}px, 0) rotate(${rot}deg)`
          } else {
            el.style.transform = ''
          }
        }
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      for (let i = 0; i < 64; i++) {
        const el = cellPieceRefs.current[i]
        if (el) el.style.transform = ''
      }
    }
  }, [isGravity, isDragging, flipped])

  const dragging = drag !== null
  useEffect(() => {
    if (!dragging) return
    const onMoveEvt = (e: PointerEvent) => {
      const d = dragRef.current
      if (!d) return
      d.x = e.clientX
      d.y = e.clientY
      const moved = d.moved || Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 6
      if (moved && !d.moved) {
        setDrag((curr) => curr ? { ...curr, moved: true } : null)
      }
      if (dragPieceRef.current) {
        dragPieceRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`
      }
      const haloEl = document.getElementById('king-emperor-halo')
      if (haloEl) {
        haloEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      }
    }
    const onUp = (e: PointerEvent) => {
      const d = dragRef.current
      setDrag(null)
      if (!d?.moved) return
      const target = squareFromPoint(e.clientX, e.clientY)
      if (target !== null && target !== d.sq) { skipNextGlideRef.current = true; tryMoveRef.current(d.sq, target) }
    }
    window.addEventListener('pointermove', onMoveEvt)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMoveEvt)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging, flipped])

  const arrowDraftRef = useRef(arrowDraft)
  arrowDraftRef.current = arrowDraft

  const drawingArrow = arrowDraft !== null
  useEffect(() => {
    if (!drawingArrow) return
    const onMoveRight = (e: PointerEvent) => {
      const sq = squareFromPoint(e.clientX, e.clientY)
      if (sq !== null) setArrowDraft((d) => (d ? { ...d, to: sq } : d))
    }
    const onUpRight = (e: PointerEvent) => {
      if (e.button !== 2) return
      const d = arrowDraftRef.current
      setArrowDraft(null)
      if (!d) return
      if (d.from === d.to) {
        setHighlights((prev) => {
          const next = new Map(prev)
          if (next.get(d.from) === d.color) next.delete(d.from)
          else next.set(d.from, d.color)
          return next
        })
      } else {
        setArrows((prev) => {
          const exists = prev.some((a) => a.from === d.from && a.to === d.to)
          if (exists) return prev.filter((a) => !(a.from === d.from && a.to === d.to))
          return [...prev, d]
        })
      }
    }
    window.addEventListener("pointermove", onMoveRight)
    window.addEventListener("pointerup", onUpRight)
    return () => {
      window.removeEventListener("pointermove", onMoveRight)
      window.removeEventListener("pointerup", onUpRight)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawingArrow, flipped])

  function handlePointerDown(e: React.PointerEvent, sq: number) {
    if (e.button === 2) {
      e.preventDefault()
      const color = e.shiftKey ? "#22c55e" : e.ctrlKey || e.metaKey ? "#ef4444" : e.altKey ? "#3b82f6" : "#f59e0b"
      setArrowDraft({ from: sq, to: sq, color })
      return
    }
    if (e.button === 0 && (arrows.length > 0 || highlights.size > 0)) {
      setArrows([])
      setHighlights(new Map())
    }
    if (cardTargets || promo || e.button !== 0) return
    if (canPremove) {
      const p = state.board[sq]
      if (p && p.color === myColor) {
        setPreSel(sq)
        setDrag({ sq, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false })
      }
      return
    }
    if (!movesFrom.has(sq)) return
    setSelected(sq)
    setDrag({ sq, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false })
  }

  function handleClick(sq: number) {
    if (promo) return
    if (cardTargets) {
      if (cardTargets.includes(sq)) onCardTarget(sq)
      return
    }
    if (canPremove && onPremoveChange) {
      const p = state.board[sq]
      if (preSel !== null) {
        if (preSel === sq) {
          setPreSel(null)
          onPremoveChange(null)
        } else if (p && p.color === myColor) {
          setPreSel(sq)
          onPremoveChange(null)
        } else {
          onPremoveChange({ from: preSel, to: sq })
          setPreSel(null)
        }
        return
      }
      if (p && p.color === myColor) {
        setPreSel(sq)
        onPremoveChange(null)
      } else {
        onPremoveChange(null)
      }
      return
    }
    if (activeSel !== null && dests.has(sq)) {
      tryMove(activeSel, sq)
      return
    }
    if (movesFrom.has(sq)) {
      setSelected(sq)
      return
    }
    setSelected(null)
  }

  const order = Array.from({ length: 64 }, (_, i) => {
    const row = Math.floor(i / 8)
    const col = i % 8
    const rank = flipped ? row : 7 - row
    const file = flipped ? 7 - col : col
    return rank * 8 + file
  })

  const dragPiece = drag?.moved ? state.board[drag.sq] : null
  const rect = boardRef.current?.getBoundingClientRect()
  const sqSize = rect ? rect.width / 8 : 0
  return (
    <div className={cn("relative mx-auto aspect-square w-full select-none", isFrozen && "bg-cover bg-center rounded-none sm:rounded-2xl overflow-hidden shadow-[0_10px_28px_rgb(0_0_0/0.45)]")} style={isFrozen ? { backgroundImage: "url(/boards/frozen.png)", backgroundSize: "100% 100%", backgroundPosition: "center" } : undefined}>
      <div
        ref={boardRef}
        role="grid"
        aria-label="Шахматная доска"
        onContextMenu={(e) => e.preventDefault()}
        style={{ transform: "translateZ(0)", willChange: "transform" }} className={cn("grid touch-none grid-cols-8 overflow-hidden", isFrozen ? "absolute inset-[6.4%] rounded-none" : "relative aspect-square w-full rounded-md shadow-[0_6px_0_rgb(0_0_0/0.35)]")}
      >
        {order.map((sq, idx) => {
          const piece = state.board[sq]
          const light = (fileOf(sq) + rankOf(sq)) % 2 === 1
          const isLast = state.lastMove && (state.lastMove.from === sq || state.lastMove.to === sq)
          const isMovedTo = state.lastMove?.to === sq && shouldGlide
          const glideDx = isMovedTo && state.lastMove ? ((flipped ? -1 : 1) * (fileOf(state.lastMove.from) - fileOf(sq))) * 100 : 0
          const glideDy = isMovedTo && state.lastMove ? ((flipped ? 1 : -1) * (rankOf(state.lastMove.from) - rankOf(sq))) * 100 : 0
          const isPremoveSq = premove && (premove.from === sq || premove.to === sq)
          const isPreSelSq = preSel === sq
          const isTarget = cardTargets?.includes(sq)
          const isPicked = cardSelection.includes(sq)
          const isDest = dests.has(sq)
          const capture = isDest && !!piece
          const bomb = bombs.get(sq)
          const puddle = puddles.get(sq)
          const isBungeeTarget = bungeeSet.has(sq)
          const col = idx % 8
          const row = Math.floor(idx / 8)
          const label = `${sqName(sq)}${piece ? `: ${PIECE_NAME[piece.type]} (${COLOR_NAME[piece.color]})` : ''}`

          return (
            <button
              key={sq}
              type="button"
              role="gridcell"
              aria-label={label}
              onPointerDown={(e) => handlePointerDown(e, sq)}
              onClick={() => handleClick(sq)}
              className={cn(
                'relative aspect-square outline-none focus-visible:z-10 focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ring',
                !isFrozen && (light ? 'bg-board-light' : 'bg-board-dark'),
                (movesFrom.has(sq) || isTarget || isDest || (canPremove && piece?.color === myColor)) && 'cursor-pointer',
              )}
            >
              {isLast && <span aria-hidden className="absolute inset-0 bg-primary/45" />}
              {activeSel === sq && <span aria-hidden className="absolute inset-0 bg-primary/60" />}
              {(isPremoveSq || isPreSelSq) && <span aria-hidden className="absolute inset-0 bg-rose-500/45" />}
              {isPicked && <span aria-hidden className="absolute inset-0 bg-primary/55" />}
              {puddle && (
                <span
                  aria-hidden
                  className="absolute inset-[6%] rounded-full opacity-80"
                  style={{ background: 'radial-gradient(circle, var(--chaos) 0%, color-mix(in srgb, var(--chaos) 50%, transparent) 55%, transparent 72%)' }}
                />
              )}
              {checkSq === sq && (
                <span
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle, var(--destructive) 0%, color-mix(in srgb, var(--destructive) 65%, transparent) 35%, transparent 72%)',
                  }}
                />
              )}
              {isTarget && <span aria-hidden className="animate-target absolute inset-0 bg-primary/15" />}
              {isBungeeTarget && (
                <span aria-label="Цель Тарзанки" className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between border-[3px] border-rose-500 bg-rose-500/20 p-0.5 animate-pulse">
                  <span className="rounded bg-rose-600 px-1 font-display text-[8px] leading-tight text-white shadow sm:text-[10px]">🎯 ТАРЗАНКА</span>
                </span>
              )}

              {!isFrozen && col === 0 && (
                <span
                  aria-hidden
                  className={cn('absolute left-0.5 top-0 text-[10px] font-bold sm:text-xs', light ? 'text-board-dark' : 'text-board-light')}
                >
                  {rankOf(sq) + 1}
                </span>
              )}
              {!isFrozen && row === 7 && (
                <span
                  aria-hidden
                  className={cn('absolute bottom-0 right-1 text-[10px] font-bold sm:text-xs', light ? 'text-board-dark' : 'text-board-light')}
                >
                  {FILES[fileOf(sq)]}
                </span>
              )}

              {piece && (
                <div
                  ref={(el) => { cellPieceRefs.current[sq] = el }}
                  className="pointer-events-none absolute inset-0"
                  style={{ willChange: 'transform' }}
                >
                  <PieceView
                    piece={piece}
                    skin={pieceSkin}
                    halfMove={h}
                    buffed={piece.id === buffedId}
                    onPuddle={!!puddle}
                    ghost={drag?.moved === true && drag.sq === sq}
                    glide={isMovedTo ? { dx: glideDx, dy: glideDy, key: `${state.halfMove}-${sq}` } : undefined}
                  />
                </div>
              )}

              {bomb && (
                <span
                  aria-label={`Бомба, взрыв через ${bomb.counter}`}
                  className="absolute bottom-[4%] left-[4%] z-20 flex h-[34%] items-center gap-0.5 rounded-full border-2 border-foreground bg-popover px-1 font-display text-[10px] text-foreground shadow-[0_2px_0_rgb(0_0_0/0.4)] sm:text-xs"
                >
                  <BombIcon className="size-3 sm:size-3.5" aria-hidden />
                  {bomb.counter}
                </span>
              )}

              {isDest && !capture && (
                <span aria-hidden className="absolute left-1/2 top-1/2 z-30 size-[30%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-popover/25" />
              )}
              {capture && (
                <span aria-hidden className="absolute inset-[3%] z-30 rounded-full border-[6px] border-popover/25 sm:border-8" />
              )}
            </button>
          )
        })}

        {promo && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-popover/60 backdrop-blur-[2px]">
            <div role="dialog" aria-label="Выбор фигуры для превращения" className="flex flex-col items-center gap-3 rounded-xl border-2 border-primary bg-card p-4 shadow-2xl">
              <p className="font-display text-lg">Превращение пешки</p>
              <div className="flex gap-2">
                {PROMO.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-label={PIECE_NAME[t]}
                    onClick={() => {
                      const m = movesFrom.get(promo.from)?.find((x) => x.to === promo.to && x.promotion === t)
                      if (m) onMove(m)
                      setPromo(null)
                    }}
                    className="size-16 rounded-lg bg-board-light p-1 shadow-[0_3px_0_rgb(0_0_0/0.35)] transition hover:-translate-y-0.5 hover:bg-primary/80"
                  >
                    <img src={(pieceSkin === 'newyear' ? `/skins/newyear/${state.turn}${(t).toUpperCase()}.svg?v=11` : pieceSrc({ color: state.turn, type: t })) || '/placeholder.svg'} alt="" className="size-full" draggable={false} />
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setPromo(null)} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                Отмена
              </button>
            </div>
          </div>
        )}
        <BoardArrowsOverlay arrows={arrows} highlights={highlights} draft={arrowDraft} flipped={flipped} />
        {overlay}
      </div>

      {activeDragPiece && (isDragging || isCollapsing) && sandevistanEnabled && !isEmperor && !isGravity && Array.from({ length: 9 }).map((_, idx) => {
        const total = 9
        const baseOp = isCrimson ? 0.68 : isPucci ? 0.62 : 0.65
        const opacity = baseOp - (idx / (total - 1 || 1)) * (baseOp - 0.1)
        const bgGrad = isCrimson
          ? 'linear-gradient(160deg, #991b1b 0%, #450a0a 55%, #180204 100%)'
          : isPucci
            ? 'linear-gradient(135deg, #e2e8f0 0%, #fde047 50%, #7dd3fc 100%)'
            : 'linear-gradient(135deg, #00e5ff, #00f5d4, #00ff88, #7bff00, #d9ff00)'
        const glowFilter = isCrimson
          ? 'drop-shadow(0 0 1.5px rgba(244, 63, 94, 0.75))'
          : isPucci
            ? 'drop-shadow(0 0 3px rgba(253, 224, 71, 0.45))'
            : 'drop-shadow(0 0 4px rgba(0, 255, 136, 0.45))'
        return (
          <div
            key={idx}
            ref={(el) => { trailRefs.current[idx] = el }}
            className={cn("pointer-events-none fixed z-40 transition-none", !isCrimson && "mix-blend-screen")}
            style={{
              left: 0,
              top: 0,
              willChange: 'transform',
              width: sqSize * 1.12,
              height: sqSize * 1.12,
              opacity: Math.max(0.05, opacity),
              background: bgGrad,
              maskImage: `url(${(pieceSkin === 'newyear' ? `/skins/newyear/${activeDragPiece.color}${(activeDragPiece.type).toUpperCase()}.svg?v=11` : pieceSrc(activeDragPiece))})`,
              WebkitMaskImage: `url(${(pieceSkin === 'newyear' ? `/skins/newyear/${activeDragPiece.color}${(activeDragPiece.type).toUpperCase()}.svg?v=11` : pieceSrc(activeDragPiece))})`,
              maskSize: 'contain',
              WebkitMaskSize: 'contain',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
              maskPosition: 'center',
              WebkitMaskPosition: 'center',
              filter: glowFilter,
            }}
          />
        )
      })}

      {isGravity && isDragging && activeDragPiece && (
        <div
          ref={vortexRef}
          className="pointer-events-none fixed z-40 flex items-center justify-center"
          style={{
            left: 0,
            top: 0,
            width: sqSize * 1.35,
            height: sqSize * 1.35,
            transform: `translate3d(${drag?.x ?? 0}px, ${drag?.y ?? 0}px, 0) translate(-50%, -50%)`,
            willChange: 'transform',
          }}
        >
          <div
            className="absolute inset-0 rounded-full border border-sky-300/45 shadow-[0_0_16px_rgba(56,189,248,0.35),inset_0_0_12px_rgba(56,189,248,0.25)]"
            style={{
              background: 'radial-gradient(circle, rgba(56,189,248,0.18) 0%, rgba(99,102,241,0.08) 55%, transparent 75%)',
            }}
          />
        </div>
      )}

      {activeDragPiece && drag && (
        <>
          {isEmperor && activeDragPiece.type === 'k' && (
            <div
              id="king-emperor-halo"
              className="pointer-events-none fixed z-50"
              style={{
                left: 0,
                top: 0,
                transform: `translate3d(${drag.x}px, ${drag.y}px, 0)`,
                willChange: 'transform',
              }}
            >
              <EmperorHalo active={Boolean(drag.moved)} size={sqSize * 1.08} />
            </div>
          )}
          <img
            src={(pieceSkin === 'newyear' ? `/skins/newyear/${activeDragPiece.color}${(activeDragPiece.type).toUpperCase()}.svg?v=11` : pieceSrc(activeDragPiece)) || '/placeholder.svg'}
            alt=""
            aria-hidden
            draggable={false}
            ref={dragPieceRef}
            className="pointer-events-none fixed z-50"
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${drag.x}px, ${drag.y}px, 0) translate(-50%, -50%)`,
              width: sqSize * 1.08,
              height: sqSize * 1.08,
              filter: isEmperor && activeDragPiece.type === 'k' && drag.moved
                ? 'drop-shadow(0 0 8px rgba(251, 191, 36, 0.55)) drop-shadow(0 8px 4px rgb(0 0 0 / 0.35))'
                : 'drop-shadow(0 8px 4px rgb(0 0 0 / 0.35))',
            }}
          />
        </>
      )}
    </div>
  )

})

function PieceView({ piece, skin = 'classic',
  halfMove,
  buffed,
  onPuddle,
  ghost,
  glide,
}: {
  piece: Piece
  halfMove: number
  buffed: boolean
  onPuddle: boolean
  ghost: boolean
  glide?: { dx: number; dy: number; key: string }
}) {
  const invisible = isActive(piece.invisibleUntil, halfMove)
  const shield = isActive(piece.shieldUntil, halfMove)
  const stunned = isActive(piece.stunnedUntil, halfMove)
  const ronin = isActive(piece.roninUntil, halfMove)
  const clone = piece.cloneUntil !== undefined
  const skeleton = piece.skeletonUntil !== undefined

  const filters = ['drop-shadow(0 3px 0 rgb(0 0 0 / 0.35))']
  if (clone) filters.push('drop-shadow(0 0 6px #d946ef)')
  if (buffed) filters.push('drop-shadow(0 0 6px #fbbf24)')
  if (skeleton) filters.push('grayscale(1) brightness(1.15)')
  if (stunned) filters.push('saturate(0.35)')

  let auraClass = ''
  if (ronin) auraClass = 'inset-[6%] rounded-full border-2 border-rose-400 bg-rose-500/20 shadow-[0_0_12px_#f43f5e]'
  else if (shield) auraClass = 'inset-[6%] rounded-full border-2 border-sky-300 bg-sky-400/25 shadow-[0_0_12px_#38bdf8]'
  else if (piece.golem) auraClass = 'inset-[8%] rounded-full border-2 border-fuchsia-400 bg-fuchsia-500/20'
  else if (onPuddle) auraClass = 'inset-[8%] rounded-full border border-purple-400 bg-purple-500/20'

  const tags: { key: string; text: string; cls: string; title: string }[] = []
  if (shield) tags.push({ key: 'shield', text: 'ЩИТ', cls: 'bg-sky-500 text-slate-950 border-sky-200', title: 'Защищён от взятия' })
  if (ronin) tags.push({ key: 'ronin', text: 'ПАРИР', cls: 'bg-rose-500 text-white border-rose-200', title: 'Контратакует при нападении' })
  if (invisible) tags.push({ key: 'inv', text: 'ИНВИЗ', cls: 'bg-indigo-600 text-white border-indigo-200', title: 'Невидимость' })
  if (stunned) tags.push({ key: 'stun', text: 'СТАН', cls: 'bg-amber-500 text-slate-950 border-amber-200', title: 'Оглушён: пропускает ход' })
  if (piece.golem) tags.push({ key: 'golem', text: 'ГОЛЕМ', cls: 'bg-fuchsia-500 text-white border-fuchsia-200', title: 'При гибели даст карту' })
  if (piece.lumberjack) tags.push({ key: 'lj', text: 'ЯРОСТЬ', cls: 'bg-purple-600 text-white border-purple-200', title: 'Оставит лужу Ярости' })
  if (clone) tags.push({ key: 'clone', text: 'КЛОН', cls: 'bg-pink-500 text-white border-pink-200', title: 'Временный клон' })
  if (skeleton) tags.push({ key: 'skel', text: 'СКЕЛЕТ', cls: 'bg-slate-600 text-white border-slate-300', title: 'Призванный скелет' })
  if (!tags.length && (onPuddle || buffed)) {
    tags.push({ key: 'buff', text: onPuddle ? 'ЯРОСТЬ' : 'БАФФ', cls: 'bg-amber-400 text-slate-950 border-amber-100', title: 'Усиление' })
  }

  return (
    <>
      {auraClass && <span aria-hidden className={cn('pointer-events-none absolute z-[5] animate-pulse', auraClass)} />}
      <img
        src={(skin === 'newyear' ? `/skins/newyear/${piece.color}${(piece.type).toUpperCase()}.svg?v=11` : pieceSrc(piece))}
        alt=""
        draggable={false}
        key={glide?.key}
        className={cn(
          'pointer-events-none absolute inset-[4%] z-10 size-[92%] transition-opacity',
          glide && 'animate-piece-glide',
          invisible && 'opacity-45',
          ghost && 'opacity-25',
        )}
        style={{ filter: filters.join(' '), ...(glide ? { '--dx': `${glide.dx}%`, '--dy': `${glide.dy}%` } as React.CSSProperties : {}) }}
      />
      {tags.length > 0 && (
        <span className="pointer-events-none absolute inset-x-[3%] bottom-[2%] z-20 flex flex-col items-center gap-[1px]">
          {tags.slice(0, 2).map((t) => (
            <span
              key={t.key}
              title={t.title}
              className={cn(
                'w-full truncate rounded border px-0.5 text-center font-display text-[8px] leading-[1.15] tracking-tight shadow-sm sm:text-[10px]',
                t.cls,
              )}
            >
              {t.text}
            </span>
          ))}
        </span>
      )}
    </>
  )
}
