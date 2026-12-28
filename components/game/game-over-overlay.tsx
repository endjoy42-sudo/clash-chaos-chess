'use client'

import { Check, Crown, Handshake, Home, RefreshCw, Search, Share2, Sparkles, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { other } from '@/lib/chaos/board'
import { createInitialState } from '@/lib/chaos/engine'
import type { ReplayFrame } from '@/lib/chaos/storage'
import type { Color, GameState, Piece, PieceType } from '@/lib/chaos/types'
import { cn } from '@/lib/utils'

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

const COLOR_NAME: Record<Color, string> = { w: 'Белые', b: 'Черные' }

export function GameOverOverlay({
  open,
  finalReason,
  finalWinner,
  myColor = 'w',
  log,
  frames,
  trophyChange = 0,
  onReview,
  onRematch,
  rematchSent = false,
  rematchDeclined = false,
  rematchOffer = false,
  onAcceptRematch,
  onDeclineRematch,
  backToMenu,
  mode = 'ai',
}: {
  open: boolean
  finalReason: string
  finalWinner: Color | null
  myColor?: Color
  log: GameState['log']
  frames?: ReplayFrame[]
  trophyChange?: number
  onReview: () => void
  onRematch: () => void
  rematchSent?: boolean
  rematchDeclined?: boolean
  rematchOffer?: boolean
  onAcceptRematch?: () => void
  onDeclineRematch?: () => void
  backToMenu: () => void
  mode?: string
}) {
  const [copied, setCopied] = useState(false)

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

  const oppColor = other(myColor)

  const { myAcc, oppAcc, myMoveCounts } = useMemo(() => {
    const pieceVal: Record<PieceType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
    const getMat = (board: (Piece | null)[], c: Color) => {
      let sum = 0
      for (let i = 0; i < board.length; i++) {
        const p = board[i]
        if (p && p.color === c) {
          sum += pieceVal[p.type] || 0
        }
      }
      return sum
    }

    let myScores: number[] = []
    let oppScores: number[] = []
    let myPrecise = 0, myInacc = 0, myBlunder = 0

    steps.forEach((s, i) => {
      const prevBoard = i > 0 ? steps[i - 1].board : createInitialState().board
      const currBoard = s.board
      const mover = s.mover
      const opp = other(mover)

      const myBefore = getMat(prevBoard, mover)
      const myAfter = getMat(currBoard, mover)
      const oppBefore = getMat(prevBoard, opp)
      const oppAfter = getMat(currBoard, opp)

      const capturedVal = oppBefore - oppAfter
      const lostVal = myBefore - myAfter
      const netLoss = lostVal - capturedVal

      let moveAcc = 95
      let cat: 'precise' | 'inacc' | 'blunder' = 'precise'

      if (netLoss >= 3) {
        cat = 'blunder'
        moveAcc = 40
      } else if (netLoss >= 1 || (lostVal > 0 && capturedVal === 0)) {
        cat = 'inacc'
        moveAcc = 75
      } else {
        cat = 'precise'
        moveAcc = 95
      }

      if (mover === myColor) {
        myScores.push(moveAcc)
        if (cat === 'precise') myPrecise++
        else if (cat === 'inacc') myInacc++
        else myBlunder++
      } else {
        oppScores.push(moveAcc)
      }
    })

    const calcAvg = (arr: number[]) => (arr.length === 0 ? 100 : Math.round(arr.reduce((a, b) => a + b, 0) / arr.length))

    return {
      myAcc: calcAvg(myScores),
      oppAcc: calcAvg(oppScores),
      myMoveCounts: { precise: myPrecise, inaccuracies: myInacc, blunders: myBlunder },
    }
  }, [steps, myColor])

  if (!open) return null

  const isWin = finalWinner === myColor
  const isDraw = finalWinner === null
  const resultTitle = isWin ? 'Победа!' : isDraw ? 'Ничья' : 'Поражение'

  const shareText = `⚔️ Clash Chaos Chess\nРезультат: ${resultTitle} (${finalReason})\nТочность: ${myAcc}%\nИграй в Telegram: https://t.me/ClashChaosChessBot`

  const handleShare = () => {
    navigator.clipboard?.writeText?.(shareText).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
    const url = `https://t.me/share/url?url=${encodeURIComponent('https://t.me/ClashChaosChessBot')}&text=${encodeURIComponent(shareText)}`
    if (typeof window !== 'undefined' && (window as any).Telegram?.WebApp?.openTelegramLink) {
      (window as any).Telegram.WebApp.openTelegramLink(url)
    } else {
      window.open(url, '_blank')
    }
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-popover/80 p-2 sm:p-4 backdrop-blur-sm">
      <div className="animate-chaos-pop flex max-h-full w-full max-w-sm flex-col gap-2 sm:gap-4 overflow-y-auto rounded-2xl sm:rounded-3xl border-2 border-primary bg-card p-3 sm:p-6 text-center shadow-2xl">
        
        {/* Header: Title, reason, trophy/elo */}
        <div className="flex flex-col items-center gap-0.5 sm:gap-1.5">
          <div className="flex size-10 sm:size-14 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-primary/20 text-primary border border-primary/40 shadow-inner">
            {isWin ? <Crown className="size-6 sm:size-8 text-amber-400" /> : isDraw ? <Handshake className="size-6 sm:size-8 text-sky-400" /> : <Trophy className="size-5 sm:size-7 text-muted-foreground" />}
          </div>
          <h2 className={cn("font-display text-xl sm:text-2xl font-bold leading-tight", isWin ? "text-amber-300" : isDraw ? "text-sky-300" : "text-rose-400")}>
            {resultTitle}
          </h2>
          <p className="text-xs text-muted-foreground">{finalReason} {finalWinner ? `(${COLOR_NAME[finalWinner]})` : ''}</p>
          
          {trophyChange !== 0 && (
            <div className={cn("mt-0.5 sm:mt-1 inline-flex items-center gap-1 rounded-full px-2.5 sm:px-3 py-0.5 text-[11px] sm:text-xs font-bold border", trophyChange > 0 ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" : "bg-rose-500/20 text-rose-300 border-rose-500/30")}>
              <Trophy className="size-3.5" />
              <span>{trophyChange > 0 ? `+${trophyChange}` : trophyChange} кубков</span>
            </div>
          )}
        </div>

        {/* Accuracy & Move stats plaque */}
        <div className="flex flex-col gap-1.5 sm:gap-2.5 rounded-xl sm:rounded-2xl border border-border/80 bg-background/60 p-2 sm:p-3 text-left">
          <div className="flex items-center justify-between border-b border-border/50 pb-1.5 sm:pb-2 text-[11px] sm:text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-foreground">
              <Sparkles className="size-3.5 text-cyan-400" />
              <span>Анализ партии</span>
            </span>
            <span className="text-muted-foreground">
              Вы: <strong className="text-foreground">{myAcc}%</strong> · Соперник: <strong className="text-foreground">{oppAcc}%</strong>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
            <div className="rounded-lg sm:rounded-xl bg-emerald-500/10 p-1.5 sm:p-2 border border-emerald-500/20">
              <div className="font-display text-sm font-bold text-emerald-400">{myMoveCounts.precise}</div>
              <div className="text-[10px] text-muted-foreground">Точные</div>
            </div>
            <div className="rounded-lg sm:rounded-xl bg-amber-500/10 p-1.5 sm:p-2 border border-amber-500/20">
              <div className="font-display text-sm font-bold text-amber-400">{myMoveCounts.inaccuracies}</div>
              <div className="text-[10px] text-muted-foreground">Неточности</div>
            </div>
            <div className="rounded-lg sm:rounded-xl bg-rose-500/10 p-1.5 sm:p-2 border border-rose-500/20">
              <div className="font-display text-sm font-bold text-rose-400">{myMoveCounts.blunders}</div>
              <div className="text-[10px] text-muted-foreground">Зевки</div>
            </div>
          </div>
        </div>

        {/* Rematch offer banner if active */}
        {rematchOffer && (
          <div className="flex flex-col gap-2 rounded-2xl border border-emerald-400/50 bg-emerald-500/10 p-3 text-center">
            <p className="text-xs font-medium text-emerald-300">Соперник предлагает реванш!</p>
            <div className="flex gap-2">
              <Button size="sm" className="flex-1 bg-emerald-500 font-display text-slate-950 hover:bg-emerald-400" onClick={onAcceptRematch}>Принять</Button>
              <Button size="sm" variant="outline" className="flex-1" onClick={onDeclineRematch}>Отклонить</Button>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-1.5 sm:gap-2">
          <Button onClick={onReview} className="h-8 sm:h-9 text-xs sm:text-sm bg-cyan-500 font-display text-slate-950 hover:bg-cyan-400 w-full gap-1.5 sm:gap-2">
            <Search className="size-4" />
            Разбор партии
          </Button>

          <Button onClick={handleShare} variant="outline" className="h-8 sm:h-9 text-xs sm:text-sm w-full gap-1.5 sm:gap-2 font-display">
            {copied ? <Check className="size-4 text-emerald-400" /> : <Share2 className="size-4" />}
            {copied ? 'Скопировано в буфер!' : 'Поделиться в ЛС'}
          </Button>

          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            <Button disabled={mode === 'p2p' && rematchSent} onClick={onRematch} className="h-8 sm:h-9 text-xs sm:text-sm font-display gap-1.5">
              <RefreshCw className={cn("size-3.5", mode === 'p2p' && rematchSent && "animate-spin")} />
              {mode === 'p2p' && rematchSent ? 'Ожидание...' : mode === 'p2p' && rematchDeclined ? 'Отклонено' : 'Реванш'}
            </Button>
            <Button variant="outline" onClick={backToMenu} className="h-8 sm:h-9 text-xs sm:text-sm font-display gap-1.5">
              <Home className="size-3.5" />
              В меню
            </Button>
          </div>
        </div>

      </div>
    </div>
  )
}
