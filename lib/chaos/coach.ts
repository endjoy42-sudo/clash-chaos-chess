import { fileOf, inCheck, neighbors, PIECE_NAME, rankOf, sqName } from './board'
import { canPlayCards } from './reducer'
import { cloneState, getLegalMoves, performMove } from './engine'
import type { Color, GameMove, GameState, Piece, PieceType } from './types'

export interface CoachTip {
  mood: 'brilliant' | 'happy' | 'warn' | 'shock'
  title: string
  message: string
  bestMove?: GameMove | null
}

const PIECE_CP: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
}

export function isRealActionLog(text: string): boolean {
return /^(Кр|[КСЛФ])?[a-h][1-8](→|×)[a-h][1-8]/.test(text)
}

export function evaluatePositionCp(state: GameState): number {
  if (state.result) {
    if (state.result.winner === 'w') return 15000
    if (state.result.winner === 'b') return -15000
    return 0
  }

  let score = 0
  const h = state.halfMove

  for (let sq = 0; sq < 64; sq++) {
    const p = state.board[sq]
    if (!p) continue

    let val = PIECE_CP[p.type]
    const f = fileOf(sq)
    const r = rankOf(sq)
    const advRank = p.color === 'w' ? r : 7 - r

    if (f >= 2 && f <= 5 && r >= 2 && r <= 5) {
      val += p.type === 'p' ? 22 : p.type === 'k' ? -25 : 20
    }
    if (p.type === 'p') {
      val += advRank * 14
    } else if ((p.type === 'n' || p.type === 'b') && advRank === 0) {
      val -= 15
    }

    if (p.shieldUntil && p.shieldUntil > h) val += 75
    if (p.roninUntil && p.roninUntil > h) val += 110
    if (p.invisibleUntil && p.invisibleUntil > h) val += 85
    if (p.stunnedUntil && p.stunnedUntil > h) val -= 90
    if (p.golem) val += 50
    if (p.lumberjack) val += 40

    score += p.color === 'w' ? val : -val
  }

  for (const bomb of state.bombs) {
    const urgency = bomb.counter <= 1 ? 1.0 : 0.45
    for (const sq of [bomb.sq, ...neighbors(bomb.sq)]) {
      const victim = state.board[sq]
      if (!victim || victim.type === 'k') continue
      if (victim.shieldUntil && victim.shieldUntil > h) continue
      const blastVal = Math.round(PIECE_CP[victim.type] * 0.7 * urgency)
      score += victim.color === 'w' ? -blastVal : blastVal
    }
  }

  if (state.collector.w) score += 140
  if (state.collector.b) score -= 140

  return score
}

function orderMoves(state: GameState, moves: GameMove[]): GameMove[] {
  return [...moves].sort((a, b) => {
    const capA = state.board[a.to] ? PIECE_CP[state.board[a.to]!.type] * 10 - PIECE_CP[state.board[a.from]!.type] : 0
    const capB = state.board[b.to] ? PIECE_CP[state.board[b.to]!.type] * 10 - PIECE_CP[state.board[b.from]!.type] : 0
    const promA = a.promotion ? 800 : 0
    const promB = b.promotion ? 800 : 0
    return capB + promB - (capA + promA)
  })
}

function alphaBeta(state: GameState, depth: number, alpha: number, beta: number, maximizingWhite: boolean): number {
  if (depth === 0 || state.result) return evaluatePositionCp(state)
  const moves = orderMoves(state, getLegalMoves(state))
  if (moves.length === 0) return evaluatePositionCp(state)

  const candidates = moves.slice(0, depth >= 3 ? 16 : 12)

  if (maximizingWhite) {
    let maxEval = -Infinity
    for (const m of candidates) {
      const sim = cloneState(state)
      sim.sim = true
      const next = performMove(sim, m)
      const ev = alphaBeta(next, depth - 1, alpha, beta, next.turn === 'w')
      if (ev > maxEval) maxEval = ev
      if (ev > alpha) alpha = ev
      if (beta <= alpha) break
    }
    return maxEval
  } else {
    let minEval = Infinity
    for (const m of candidates) {
      const sim = cloneState(state)
      sim.sim = true
      const next = performMove(sim, m)
      const ev = alphaBeta(next, depth - 1, alpha, beta, next.turn === 'w')
      if (ev < minEval) minEval = ev
      if (ev < beta) beta = ev
      if (beta <= alpha) break
    }
    return minEval
  }
}

export function findBestMoveSearch(state: GameState, depth = 3): { move: GameMove | null; scoreCp: number } {
  const moves = orderMoves(state, getLegalMoves(state))
  if (moves.length === 0) return { move: null, scoreCp: evaluatePositionCp(state) }

  const isWhite = state.turn === 'w'
  let bestMove = moves[0]
  let bestScore = isWhite ? -Infinity : Infinity

  for (const m of moves.slice(0, 20)) {
    const sim = cloneState(state)
    sim.sim = true
    const next = performMove(sim, m)
    const sc = alphaBeta(next, depth - 1, -Infinity, Infinity, next.turn === 'w')
    if (isWhite ? sc > bestScore : sc < bestScore) {
      bestScore = sc
      bestMove = m
    }
  }
  return { move: bestMove, scoreCp: bestScore }
}

function cpToWinPct(cp: number): number {
  const clamped = Math.max(-1200, Math.min(1200, cp))
  return 100 / (1 + Math.exp(-0.004 * clamped))
}

function materialBalance(board: (Piece | null)[], color: Color): number {
  let sum = 0
  for (const p of board) {
    if (!p || p.type === 'k') continue
    sum += p.color === color ? PIECE_CP[p.type] : -PIECE_CP[p.type]
  }
  return sum
}

export function evaluateRealMove(
  prevState: GameState,
  nextState: GameState,
  moverColor: Color,
  logText: string,
  isEffect: boolean,
): {
  badge: 'brilliant' | 'great' | 'best' | 'inaccuracy' | 'blunder'
  label: string
  comment: string
  mood: 'brilliant' | 'happy' | 'warn' | 'shock'
  evalScore: number
  accuracyPct: number
} {
  if (logText.includes('Мат')) {
    return {
      badge: 'brilliant',
      label: '!! Мат',
      comment: 'Шах и мат! Безупречное завершение партии на арене!',
      mood: 'brilliant',
      evalScore: moverColor === 'w' ? 10 : -10,
      accuracyPct: 100,
    }
  }

  const bestBefore = findBestMoveSearch({ ...prevState, turn: moverColor }, 2)
  const actualAfterCp = alphaBeta({ ...nextState, turn: moverColor === 'w' ? 'b' : 'w' }, 2, -Infinity, Infinity, moverColor !== 'w')

  const bestWinPct = moverColor === 'w' ? cpToWinPct(bestBefore.scoreCp) : 100 - cpToWinPct(bestBefore.scoreCp)
  const actualWinPct = moverColor === 'w' ? cpToWinPct(actualAfterCp) : 100 - cpToWinPct(actualAfterCp)
  const winLoss = Math.max(0, bestWinPct - actualWinPct)

  const evalScore = Math.max(-10, Math.min(10, Number((actualAfterCp / 100).toFixed(1))))
  const accuracyPct = Math.round(Math.max(10, Math.min(100, 103.1668 * Math.exp(-0.048 * winLoss) - 3.1669)))

  const matBefore = materialBalance(prevState.board, moverColor)
  const matAfter = materialBalance(nextState.board, moverColor)
  const sacrificed = matBefore - matAfter >= 200

  if (winLoss >= 20) {
    const hint = bestBefore.move ? ` Сильнее было ${sqName(bestBefore.move.from)} → ${sqName(bestBefore.move.to)}.` : ''
    return {
      badge: 'blunder',
      label: '?? Зевок',
      comment: `Грубый зевок: соперник получает решающий перевес.${hint}`,
      mood: 'shock',
      evalScore,
      accuracyPct,
    }
  }

  if (winLoss >= 11) {
    const hint = bestBefore.move ? ` Лучше было ${sqName(bestBefore.move.from)} → ${sqName(bestBefore.move.to)}.` : ''
    return {
      badge: 'blunder',
      label: '? Ошибка',
      comment: `Серьёзная ошибка — упущено преимущество.${hint}`,
      mood: 'warn',
      evalScore,
      accuracyPct,
    }
  }

  if (winLoss >= 4.5) {
    const hint = bestBefore.move ? ` Точнее: ${sqName(bestBefore.move.from)} → ${sqName(bestBefore.move.to)}.` : ''
    return {
      badge: 'inaccuracy',
      label: '?! Неточность',
      comment: `Неточность — позиция немного просела.${hint}`,
      mood: 'warn',
      evalScore,
      accuracyPct,
    }
  }

  if ((sacrificed && winLoss <= 2 && actualWinPct >= 54) || (isEffect && actualWinPct - bestWinPct >= 9)) {
    return {
      badge: 'brilliant',
      label: '!! Бриллиант',
      comment: isEffect
        ? 'Блестящий розыгрыш карты Хаоса! Переворот позиции.'
        : 'Блестящая тактическая жертва с глубоким расчётом!',
      mood: 'brilliant',
      evalScore,
      accuracyPct: 100,
    }
  }

  if (winLoss <= 1.2 && (logText.includes('×') || isEffect)) {
    return {
      badge: 'great',
      label: '! Отличный',
      comment: 'Точный тактический ход с сохранением давления.',
      mood: 'happy',
      evalScore,
      accuracyPct,
    }
  }

  if (prevState.halfMove <= 8 && winLoss <= 3) {
    return {
      badge: 'best',
      label: '📖 Книжный',
      comment: 'Стандартное развитие фигур в начале партии.',
      mood: 'happy',
      evalScore,
      accuracyPct,
    }
  }

  if (winLoss <= 0.8) {
    return {
      badge: 'best',
      label: '★ Лучший',
      comment: 'Сильнейший ход в данной позиции по оценке движка.',
      mood: 'happy',
      evalScore,
      accuracyPct,
    }
  }

  return {
    badge: 'great',
    label: '✓ Хороший',
    comment: 'Крепкий игровой ход, но был чуть более острый вариант.',
    mood: 'happy',
    evalScore,
    accuracyPct,
  }
}

export function getLiveCoachAdvice(state: GameState): CoachTip {
  const me = state.turn
  const enemy: Color = me === 'w' ? 'b' : 'w'
  const checked = inCheck(state.board, me)
  const { move: bestMove } = findBestMoveSearch(state, 3)

  if (checked) {
    return {
      mood: 'shock',
      title: 'Король под шахом!',
      message: bestMove
        ? `Срочно защищай короля! Лучший ответ: ${sqName(bestMove.from)} → ${sqName(bestMove.to)}.`
        : 'Король атакован! Найди безопасное поле.',
      bestMove,
    }
  }

  const enemyMoves = getLegalMoves({ ...state, turn: enemy })
  let hangingSq = -1
  let hangingVal = 0
  for (const em of enemyMoves) {
    const victim = state.board[em.to]
    if (victim && victim.color === me && !victim.shieldUntil && PIECE_CP[victim.type] > hangingVal) {
      hangingVal = PIECE_CP[victim.type]
      hangingSq = em.to
    }
  }

  if (hangingSq >= 0 && hangingVal >= 300) {
    const piece = state.board[hangingSq]!
    return {
      mood: 'warn',
      title: `${PIECE_NAME[piece.type]} на ${sqName(hangingSq)} под боем!`,
      message: bestMove
        ? `Соперник угрожает забрать фигуру. Рекомендую ${sqName(bestMove.from)} → ${sqName(bestMove.to)}.`
        : `Уведи фигуру с поля ${sqName(hangingSq)}!`,
      bestMove,
    }
  }

  const cardIdea = state.chaosOpened && canPlayCards(state) && state.hands[state.turn].length > 0
  if (cardIdea && state.chaosOpened) {
    return {
      mood: 'brilliant',
      title: 'Время для карты Хаоса!',
      message: bestMove
        ? `Можно переломить ход боя картой из руки или сыграть ${sqName(bestMove.from)} → ${sqName(bestMove.to)}.`
        : 'Отличный момент, чтобы разыграть карту из руки!',
      bestMove,
    }
  }

  if (bestMove) {
    const target = state.board[bestMove.to]
    const f = fileOf(bestMove.to)
    const r = rankOf(bestMove.to)
    const inCenter = f >= 2 && f <= 5 && r >= 2 && r <= 5
    const reason = target
      ? `выгодно забираем ${PIECE_NAME[target.type].toLowerCase()} на ${sqName(bestMove.to)}`
      : inCenter
        ? `захватываем контроль над центром (${sqName(bestMove.to)})`
        : `усиливаем позицию (${sqName(bestMove.from)} → ${sqName(bestMove.to)})`
    return {
      mood: 'happy',
      title: 'Совет Короля',
      message: `Лучший ход: ${sqName(bestMove.from)} → ${sqName(bestMove.to)} — ${reason}.`,
      bestMove,
    }
  }

  return { mood: 'happy', title: 'Тренер на связи', message: 'Контролируй центр и береги фигуры перед Хаосом!' }
}
