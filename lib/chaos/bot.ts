import { fileOf, findKing, rankOf } from './board'
import { CARD_SPECS } from './effects'
import { getLegalMoves } from './engine'
import { canPlayCards, getPrompt } from './reducer'
import type { Color, GameMove, GameState, PieceType } from './types'

export interface BotProfile {
  id: string
  name: string
  title: string
  rating: number
  avatar: string
  accent: string
  depth: 1 | 2
  blunderChance: number
  cardChance: number
  tauntStart: string
  tauntCard: string
  tauntWin: string
}

export const BOTS: BotProfile[] = [
  {
    id: 'goblin',
    name: 'Тренер Гоблин',
    title: 'Учебный лагерь',
    rating: 650,
    avatar: '👺',
    accent: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
    depth: 1,
    blunderChance: 0.35,
    cardChance: 0.45,
    tauntStart: 'Хи-хи! Блестящие фигурки, сейчас утащу!',
    tauntCard: 'Лови сюрприз из бочки!',
    tauntWin: 'Золото и кубки мои! Гы-гы!',
  },
  {
    id: 'knight',
    name: 'Благородный Рыцарь',
    title: 'Королевская арена',
    rating: 1150,
    avatar: '⚔️',
    accent: 'border-sky-500 bg-sky-500/15 text-sky-300',
    depth: 1,
    blunderChance: 0.12,
    cardChance: 0.65,
    tauntStart: 'За честь Короля! Да начнётся честная дуэль.',
    tauntCard: 'Мой щит и меч готовы к атаке!',
    tauntWin: 'Отличная партия, достойный соперник!',
  },
  {
    id: 'skeleton_king',
    name: 'Король Скелетов',
    title: 'Легендарная арена',
    rating: 1650,
    avatar: '💀',
    accent: 'border-purple-500 bg-purple-500/15 text-purple-300',
    depth: 2,
    blunderChance: 0.04,
    cardChance: 0.85,
    tauntStart: 'Твоя армия пополнит мою коллекцию душ...',
    tauntCard: 'Восстаньте из пепла!',
    tauntWin: 'Никто не сбежит из склепа!',
  },
  {
    id: 'heroic_queen',
    name: 'Героическая Ферзь',
    title: 'Абсолютный Чемпион',
    rating: 2200,
    avatar: '👑',
    accent: 'border-amber-400 bg-amber-400/15 text-amber-300',
    depth: 2,
    blunderChance: 0,
    cardChance: 0.95,
    tauntStart: 'Я вижу на пять ходов вперёд. Попробуй удивить.',
    tauntCard: 'Безупречный тактический приём.',
    tauntWin: 'Шах и мат. Корона остаётся у меня.',
  },
]

export function makeCustomBot(base: BotProfile, rating: number): BotProfile {
  const depth: 1 | 2 = rating >= 1500 ? 2 : 1
  const blunderChance = rating >= 1800 ? 0 : rating >= 1200 ? 0.06 : rating >= 700 ? 0.18 : 0.35
  return { ...base, rating, title: `Рейтинг ${rating}`, depth, blunderChance, cardChance: rating >= 1400 ? 0.85 : 0.55 }
}

const PIECE_VAL: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
}

export function evaluateBoard(state: GameState, perspective: Color): number {
  let score = 0
  for (let sq = 0; sq < 64; sq++) {
    const p = state.board[sq]
    if (!p) continue
    let val = PIECE_VAL[p.type]
    const f = fileOf(sq)
    const r = rankOf(sq)
    if (f >= 2 && f <= 5 && r >= 2 && r <= 5) val += 18
    if (p.type === 'p') {
      const adv = p.color === 'w' ? r : 7 - r
      val += adv * 12
    }
    if (p.shieldUntil && p.shieldUntil > state.halfMove) val += 45
    if (p.roninUntil && p.roninUntil > state.halfMove) val += 90
    score += p.color === perspective ? val : -val
  }
  return score
}

export function pickBotCardPlay(state: GameState, bot: BotProfile): { uid: string; targets: number[]; option?: string } | null {
  if (!canPlayCards(state)) return null
  if (Math.random() > bot.cardChance) return null

  const hand = state.hands[state.turn]
  const shuffled = [...hand].sort(() => Math.random() - 0.5)

  for (const card of shuffled) {
    const spec = CARD_SPECS[card.cardId]
    if (spec.check && spec.check(state, state.turn) !== null) continue
    if (card.cardId === 'elixir_collector') continue

    const simState: GameState = {
      ...state,
      pending: { uid: card.uid, cardId: card.cardId, selection: [] },
    }
    const p1 = getPrompt(simState)
    if (!p1) continue

    if (p1.options && p1.options.length > 0) {
      const opt = p1.options[Math.floor(Math.random() * p1.options.length)]
      return { uid: card.uid, targets: [], option: opt.id }
    }

    if (p1.canConfirm && p1.targets.length === 0) {
      return { uid: card.uid, targets: [] }
    }

    if (p1.targets.length > 0) {
      const t1 = p1.targets[Math.floor(Math.random() * p1.targets.length)]
      const sim2: GameState = {
        ...simState,
        pending: { uid: card.uid, cardId: card.cardId, selection: [t1] },
      }
      const p2 = getPrompt(sim2)
      if (!p2 || p2.canConfirm || p2.targets.length === 0) {
        return { uid: card.uid, targets: [t1] }
      }
      const t2 = p2.targets[Math.floor(Math.random() * p2.targets.length)]
      return { uid: card.uid, targets: [t1, t2] }
    }
  }
  return null
}

export function pickBotMove(state: GameState, bot: BotProfile): GameMove | null {
  const moves = getLegalMoves(state)
  if (moves.length === 0) return null

  if (Math.random() < bot.blunderChance) {
    return moves[Math.floor(Math.random() * moves.length)]
  }

  const enemyColor: Color = state.turn === 'w' ? 'b' : 'w'
  const enemyKing = findKing(state.board, enemyColor)

  let bestScore = -Infinity
  let bestMoves: GameMove[] = []

  for (const m of moves) {
    let score = Math.random() * 14
    const target = state.board[m.to]
    const mover = state.board[m.from]

    if (target) {
      score += PIECE_VAL[target.type] * 1.15 - (mover ? PIECE_VAL[mover.type] * 0.15 : 0)
    }
    if (m.promotion) score += PIECE_VAL[m.promotion]

    if (enemyKing >= 0) {
      const distBefore = Math.abs(fileOf(m.from) - fileOf(enemyKing)) + Math.abs(rankOf(m.from) - rankOf(enemyKing))
      const distAfter = Math.abs(fileOf(m.to) - fileOf(enemyKing)) + Math.abs(rankOf(m.to) - rankOf(enemyKing))
      if (distAfter < distBefore) score += 12
    }

    const tf = fileOf(m.to)
    const tr = rankOf(m.to)
    if (tf >= 2 && tf <= 5 && tr >= 2 && tr <= 5) score += 18

    if (score > bestScore) {
      bestScore = score
      bestMoves = [m]
    } else if (Math.abs(score - bestScore) < 5) {
      bestMoves.push(m)
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? moves[0]
}
