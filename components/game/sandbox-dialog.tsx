'use client'

import { FastForward, RotateCcw, X, Trash2, Eraser, Check, LayoutGrid, Layers } from 'lucide-react'
import { type Dispatch, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { COLOR_NAME, initialBoard, makePiece } from '@/lib/chaos/board'
import { CARDS, type CardDef } from '@/lib/chaos/cards'
import { CHAOS_START } from '@/lib/chaos/engine'
import type { GameAction } from '@/lib/chaos/reducer'
import type { Color, GameState, Piece, PieceType } from '@/lib/chaos/types'
import { cn } from '@/lib/utils'
import { GameCard } from './game-card'
import { pieceSrc } from './chess-board'

const GROUPS: { id: CardDef['group']; title: string }[] = [
  { id: 'pawn', title: 'Пешки' },
  { id: 'major', title: 'Фигуры и спецкарты' },
  { id: 'king', title: 'Карты короля и чемпионов' },
  
]

const PIECE_TYPES: { type: PieceType; label: string }[] = [
  { type: 'k', label: 'Король' },
  { type: 'q', label: 'Ферзь' },
  { type: 'r', label: 'Ладья' },
  { type: 'b', label: 'Слон' },
  { type: 'n', label: 'Конь' },
  { type: 'p', label: 'Пешка' },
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
  const [tab, setTab] = useState<'cards' | 'board'>('cards')
  const ultraUnlocked = typeof window !== 'undefined' && Boolean((window as unknown as { __cccUltra?: boolean }).__cccUltra)
  const [color, setColor] = useState<Color>(state.turn)
  const [lastAdded, setLastAdded] = useState<string | null>(null)

  // Board editor state
  const [board, setBoard] = useState<(Piece | null)[]>([])
  const [turn, setTurn] = useState<Color>('w')
  const [selectedTool, setSelectedTool] = useState<{ color: Color; type: PieceType } | 'erase' | null>({ color: 'w', type: 'p' })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) {
      setColor(state.turn)
      setBoard(state.board.map((p) => (p ? { ...p } : null)))
      setTurn(state.turn)
      el.showModal()
    }
    if (!open && el.open) el.close()
  }, [open, state.turn, state.board])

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
              Песочница и редактор
            </h2>
            <p className="text-sm text-muted-foreground">Выдача карт, управление партией и редактор позиции доски</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Закрыть песочницу">
            <X aria-hidden />
          </Button>
        </header>

        {/* Tab switch */}
        <div className="flex border-b bg-muted/40 px-5 py-2 gap-2">
          <Button
            variant={tab === 'cards' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setTab('cards')}
            className="gap-1.5 font-display text-xs"
          >
            <Layers className="size-4" />
            Выдача карт
          </Button>
          <Button
            variant={tab === 'board' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setTab('board')}
            className="gap-1.5 font-display text-xs"
          >
            <LayoutGrid className="size-4" />
            Редактор доски
          </Button>
        </div>

        {tab === 'cards' ? (
          <>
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
              {[...GROUPS, ...(ultraUnlocked ? [{ id: 'ultra' as const, title: '⚡ Ультра-карты' }] : [])].map((g) => (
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
          </>
        ) : (
          <div className="flex flex-col md:flex-row gap-6 overflow-y-auto px-5 py-5">
            {/* Left: Board & Apply / Reset controls */}
            <div className="flex flex-col items-center gap-4 flex-1">
              <div className="flex flex-wrap items-center justify-center gap-3 w-full">
                <div role="radiogroup" aria-label="Ход" className="flex rounded-lg border-2 bg-popover p-1">
                  {(['w', 'b'] as Color[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={turn === c}
                      onClick={() => setTurn(c)}
                      className={cn(
                        'rounded-md px-3 py-1.5 text-sm font-semibold transition',
                        turn === c ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      Ход: {COLOR_NAME[c]}
                    </button>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setBoard(initialBoard())}
                >
                  <RotateCcw className="size-4" />
                  Начальная расстановка
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setBoard(Array(64).fill(null))}
                >
                  <Trash2 className="size-4" />
                  Очистить доску
                </Button>
              </div>

              {/* 8x8 Chessboard */}
              <div className="aspect-square w-full max-w-[400px] grid grid-cols-8 grid-rows-8 overflow-hidden rounded-xl border-2 border-border shadow-xl">
                {Array.from({ length: 64 }, (_, i) => {
                  const rank = 7 - Math.floor(i / 8)
                  const file = i % 8
                  const sq = rank * 8 + file
                  const light = (file + rank) % 2 === 1
                  const p = board[sq]
                  return (
                    <button
                      key={sq}
                      type="button"
                      onClick={() => {
                        const next = [...board]
                        if (selectedTool === 'erase') {
                          next[sq] = null
                        } else if (selectedTool) {
                          next[sq] = makePiece(selectedTool.type, selectedTool.color, `${selectedTool.color}${selectedTool.type}_${Date.now()}_${sq}`)
                        }
                        setBoard(next)
                      }}
                      className={cn(
                        'relative flex items-center justify-center transition hover:opacity-90',
                        light ? 'bg-board-light' : 'bg-board-dark',
                      )}
                    >
                      {p && <img src={pieceSrc(p)} alt="" className="relative z-10 size-[88%]" draggable={false} />}
                    </button>
                  )
                })}
              </div>

              <Button
                className="w-full max-w-[400px] font-display"
                onClick={() => {
                  dispatch({ type: 'LOAD_BOARD', board, turn })
                  onClose()
                }}
              >
                <Check className="size-4" />
                Применить позицию в игру
              </Button>
            </div>

            {/* Right: Palette of pieces & tools */}
            <div className="flex flex-col gap-4 w-full md:w-72 border-t md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-5">
              <h3 className="font-display text-base text-primary">Палитра фигур</h3>
              <p className="text-xs text-muted-foreground">Выберите инструмент или фигуру, затем кликните по клетке доски.</p>

              {/* Erase button */}
              <button
                type="button"
                onClick={() => setSelectedTool('erase')}
                className={cn(
                  'flex items-center gap-3 rounded-xl border-2 p-3 text-sm font-semibold transition',
                  selectedTool === 'erase' ? 'border-destructive bg-destructive/15 text-destructive' : 'border-border bg-card hover:bg-accent',
                )}
              >
                <Eraser className="size-5" />
                Очистить клетку (Ластик)
              </button>

              {/* White pieces */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Белые фигуры</span>
                <div className="grid grid-cols-3 gap-2">
                  {PIECE_TYPES.map(({ type, label }) => {
                    const isSelected = selectedTool !== 'erase' && selectedTool?.color === 'w' && selectedTool?.type === type
                    return (
                      <button
                        key={`w-${type}`}
                        type="button"
                        onClick={() => setSelectedTool({ color: 'w', type })}
                        className={cn(
                          'flex flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 transition',
                          isSelected ? 'border-primary bg-primary/20 shadow-md' : 'border-border bg-card hover:bg-accent',
                        )}
                      >
                        <img src={pieceSrc({ color: 'w', type })} alt={label} className="size-8" draggable={false} />
                        <span className="text-[10px] font-medium">{label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Black pieces */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Чёрные фигуры</span>
                <div className="grid grid-cols-3 gap-2">
                  {PIECE_TYPES.map(({ type, label }) => {
                    const isSelected = selectedTool !== 'erase' && selectedTool?.color === 'b' && selectedTool?.type === type
                    return (
                      <button
                        key={`b-${type}`}
                        type="button"
                        onClick={() => setSelectedTool({ color: 'b', type })}
                        className={cn(
                          'flex flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 transition',
                          isSelected ? 'border-primary bg-primary/20 shadow-md' : 'border-border bg-card hover:bg-accent',
                        )}
                      >
                        <img src={pieceSrc({ color: 'b', type })} alt={label} className="size-8" draggable={false} />
                        <span className="text-[10px] font-medium">{label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
}
