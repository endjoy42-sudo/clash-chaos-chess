import {
  chessFor,
  cloneBoard,
  COLOR_NAME,
  fileOf,
  findPiece,
  forward,
  inCheck,
  initialBoard,
  isActive,
  lastRank,
  neighbors,
  offset,
  other,
  PIECE_NAME,
  PIECE_SHORT,
  rankOf,
  sqIndex,
  sqName,
} from './board'
import { CARD_MAP, CARDS } from './cards'
import type { Color, GameMove, GameState, LogTone, Piece, PieceType, TurnState } from './types'

export const CHAOS_START = 11
export const HAND_LIMIT = 2
export const CARD_LIFE = 3
export const DRAW_EVERY = 3

export const freshTurn = (): TurnState => ({
  cardPlayed: false,
  movesMade: 0,
  buff: null,
  bonusQueue: [],
  currentBonus: null,
  chain: null,
  chainUsed: false,
  puddleUsed: false,
})

export function createInitialState(seed = Math.floor(Math.random() * 1e9)): GameState {
  return {
    board: initialBoard(),
    turn: 'w',
    halfMove: 1,
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    ep: null,
    hands: { w: [], b: [] },
    drawIn: { w: 0, b: 0 },
    bombs: [],
    bungeeMarks: [],
    captured: { w: [], b: [] },
    puddles: [],
    collector: { w: false, b: false },
    ts: freshTurn(),
    pending: null,
    lastMove: null,
    log: [
      {
        id: 0,
        text: 'Партия началась. Первые 10 полуходов — классические шахматы.',
        color: null,
        tone: 'system',
      },
    ],
    result: null,
    chaosOpened: false,
    chaosBannerKey: null,
    flash: null,
    nextId: 1,
    seed,
  } as GameState
}

export function cloneState(s: GameState): GameState {
  return {
    ...s,
    board: cloneBoard(s.board),
    castling: { ...s.castling },
    hands: { w: [...s.hands.w], b: [...s.hands.b] },
    drawIn: { ...s.drawIn },
    bombs: s.bombs.map((b) => ({ ...b })),
    bungeeMarks: s.bungeeMarks.map((m) => ({ ...m })),
    captured: { w: [...s.captured.w], b: [...s.captured.b] },
    puddles: [...s.puddles],
    collector: { ...s.collector },
    ts: {
      ...s.ts,
      bonusQueue: [...s.ts.bonusQueue],
      buff: s.ts.buff ? { ...s.ts.buff } : null,
      chain: s.ts.chain ? { ...s.ts.chain } : null,
    },
    log: [...s.log],
  }
}

export const newId = (s: GameState) => `x${s.nextId++}`

export function addLog(s: GameState, text: string, tone: LogTone, color: Color | null = s.turn) {
  if (s.sim) return
  s.log.push({ id: s.nextId++, text, color, tone })
}

export function revokeCastling(s: GameState, sq: number) {
  if (sq === 0 || sq === 4) s.castling.wQ = false
  if (sq === 7 || sq === 4) s.castling.wK = false
  if (sq === 56 || sq === 60) s.castling.bQ = false
  if (sq === 63 || sq === 60) s.castling.bK = false
}

export function drawCard(s: GameState, color: Color): boolean {
  if (s.sim) return true
  if (s.hands[color].length >= HAND_LIMIT) return false
  const base = ((s as GameState & { seed?: number }).seed ?? 1337) ^ (s.halfMove * 2654435761) ^ (color === "w" ? 101 : 202)
  const hash = Math.abs(Math.imul(base ^ (base >>> 16), 2246822519))
  const pool = CARDS.filter((c) => c.rarity !== 'ultra'); const card = pool[hash % pool.length]
  s.hands[color].push({ uid: newId(s), cardId: card.id, life: CARD_LIFE })
  addLog(s, `${COLOR_NAME[color]} получают карту «${card.name}»`, 'card', color)
  return true
}

function onDeath(s: GameState, piece: Piece, sq: number) {
  revokeCastling(s, sq)
  if (piece.golem) {
    if (!drawCard(s, piece.color)) {
      s.drawIn[piece.color] = Math.max(0, s.drawIn[piece.color] - 2)
      addLog(s, 'Эликсирный голем: рука полна — следующая карта придёт на 2 хода раньше', 'effect', piece.color)
    } else {
      addLog(s, 'Эликсирный голем лопнул и принёс бонусную карту!', 'effect', piece.color)
    }
  }
  if (piece.lumberjack) {
    s.puddles.push({ id: newId(s), sq, owner: piece.color, until: s.halfMove + 4 })
    addLog(s, `Дровосек пал на ${sqName(sq)} и оставил Лужу Ярости`, 'effect', piece.color)
  }
  if (piece.goblinGiant) {
    const spots: number[] = []
    for (const n of neighbors(sq)) {
      if (spots.length >= 2) break
      if (!s.board[n] && rankOf(n) !== 0 && rankOf(n) !== 7 && !spots.includes(n)) {
        const copy = [...s.board]; copy[n] = { id: 'tmp', type: 'p', color: piece.color }
        if (!inCheck(copy, other(piece.color))) spots.push(n)
      }
    }
    for (const sp of spots) {
      s.board[sp] = { id: newId(s), type: 'p', color: piece.color }
    }
    if (spots.length > 0) addLog(s, `Гоблин-гигант пал — выпрыгнуло пешек: ${spots.length}!`, 'effect', piece.color)
  }
  if (piece.phoenixMark && piece.type !== 'k' && piece.type !== 'p') {
    const eggSq = neighbors(sq).find((n) => !s.board[n] && rankOf(n) !== 0 && rankOf(n) !== 7) ?? null
    if (eggSq !== null) {
      s.board[eggSq] = {
        id: newId(s),
        type: 'p',
        color: piece.color,
        phoenixEggUntil: s.halfMove + 2,
        phoenixPieceType: piece.type,
      }
      addLog(s, `Яйцо Феникса появилось на ${sqName(eggSq)} — вылупится через 1 ход!`, 'effect', piece.color)
    }
  }

}

/** Effect-based destruction. Shields absorb and invisible pieces are untouched unless `force`. Kings always survive. */
export function destroyAt(s: GameState, sq: number, byColor: Color | null, force = false): boolean {
  const p = s.board[sq]
  if (!p || p.type === 'k' || (byColor && p.color === byColor)) return false
  if (!force) {
    if (isActive(p.invisibleUntil, s.halfMove)) return false
    if (isActive(p.shieldUntil, s.halfMove)) {
      delete p.shieldUntil
      addLog(s, `Щит на ${sqName(sq)} поглотил удар`, 'effect', p.color)
      return false
    }
  }
  s.board[sq] = null
  onDeath(s, p, sq)
  return true
}

function nearestEmptyAdjacent(s: GameState, sq: number): number | null {
  const ns = neighbors(sq).sort((a, b) => {
    const da = Math.abs(fileOf(a) - fileOf(sq)) + Math.abs(rankOf(a) - rankOf(sq))
    const db = Math.abs(fileOf(b) - fileOf(sq)) + Math.abs(rankOf(b) - rankOf(sq))
    return da - db
  })
  return ns.find((n) => !s.board[n]) ?? null
}

interface MoveResult {
  turnEnds: boolean
  piece: Piece
  captured: Piece | null
  landing: number
}

export function executeMove(s: GameState, move: GameMove): MoveResult {
  const color = s.turn
  const h = s.halfMove
  const piece = s.board[move.from]!
  const isEp = move.flags.includes('e')
  const capSq = isEp ? move.to - 8 * forward(color) : move.to
  const rawTarget = s.board[capSq]
  const target = rawTarget && rawTarget.color !== color ? rawTarget : null
  const buff = s.ts.buff && s.ts.buff.pieceId === piece.id ? s.ts.buff.kind : null
  const infernoReady = buff === 'inferno_dragon' || ((piece.inferno || piece.infernoDragon) && (piece.lastMovedHalfMove === undefined || h - piece.lastMovedHalfMove > 2))
  const label = `${PIECE_SHORT[piece.type]}${sqName(move.from)}`
  s.ep = null

  if (target) {
    if (target.type === 'p' && isActive(target.roninUntil, h) && 'nbrq'.includes(piece.type) && !infernoReady) {
      s.board[move.from] = null
      onDeath(s, piece, move.from)
      addLog(s, `Стойка Ронина! Пешка на ${sqName(capSq)} парировала и уничтожила: ${PIECE_NAME[piece.type]}`, 'danger')
      return { turnEnds: true, piece, captured: null, landing: move.from }
    }
    if (isActive(target.shieldUntil, h) && 'pnbk'.includes(piece.type) && !infernoReady) {
      delete target.shieldUntil
      addLog(s, `${label} отскочил от щита на ${sqName(capSq)} — щит сломан, ход окончен`, 'effect')
      return { turnEnds: true, piece, captured: null, landing: move.from }
    }
  }

  s.board[move.from] = null
  if (target) {
    s.board[capSq] = null
    onDeath(s, target, capSq)
  }
  s.board[move.to] = piece
  piece.lastMovedHalfMove = s.halfMove
  if (infernoReady && target) {
    if (!drawCard(s, color)) {
      s.drawIn[color] = Math.max(0, s.drawIn[color] - 1)
    }
    addLog(s, `Пламенный Дракон пробивает защиту и приносит +1 эликсир!`, 'effect', color)
  }
  revokeCastling(s, move.from)
  revokeCastling(s, move.to)

  if (move.flags.includes('k')) {
    s.board[move.from + 1] = s.board[move.from + 3]
    s.board[move.from + 3] = null
  } else if (move.flags.includes('q')) {
    s.board[move.from - 1] = s.board[move.from - 4]
    s.board[move.from - 4] = null
  }
  if (move.flags.includes('b')) s.ep = (move.from + move.to) / 2

  if (move.promotion && piece.type === 'p') {
    piece.type = move.promotion
    delete piece.roninUntil
    delete piece.golem
    delete piece.lumberjack
  }

  addLog(
    s,
    `${label}${target ? '×' : '→'}${sqName(move.to)}${move.promotion ? ` = ${PIECE_NAME[move.promotion]}` : ''}${
      move.custom === 'dash' ? ' (рывок)' : move.custom === 'chain' ? ' (цепной рывок)' : ''
    }`,
    'move',
  )

  let landing = move.to

  if (buff === 'dark_prince' && target) {
    for (const df of [-1, 1]) {
      const sq = offset(move.to, df, 0)
      if (sq !== null && s.board[sq]?.type === 'p' && destroyAt(s, sq, color))
        addLog(s, `Булава Тёмного Принца сносит пешку на ${sqName(sq)}`, 'effect')
    }
  }
  if (buff === 'royal_ghost' && target) {
    for (const df of [-1, 0, 1]) {
      const sq = offset(move.to, df, forward(color))
      if (sq !== null && s.board[sq]?.type === 'p' && destroyAt(s, sq, color))
        addLog(s, `Призрачный удар уничтожает пешку на ${sqName(sq)}`, 'effect')
    }
  }
  if (buff === 'witch' && target?.type === 'p') {
    const spot = nearestEmptyAdjacent(s, move.to)
    if (spot !== null) {
      s.board[spot] = { id: newId(s), type: 'n', color }
      addLog(s, `Ведьма-бабуля воскрешает пешку как коня на ${sqName(spot)}`, 'effect')
    }
  }
  if (buff === 'archer' && target) {
    const df = Math.sign(fileOf(move.to) - fileOf(move.from))
    const dr = Math.sign(rankOf(move.to) - rankOf(move.from))
    const behind = offset(capSq, df, dr)
    const t2 = behind !== null ? s.board[behind] : null
    if (behind !== null && t2 && t2.color !== color && (target.type === 'p' || t2.type === 'p')) {
      if (destroyAt(s, behind, color)) addLog(s, `Стрела лучника пронзает фигуру на ${sqName(behind)}`, 'effect')
    }
  }
  if (buff === 'ice_spirit') {
    const freezeSq = neighbors(move.to).find((n) => s.board[n] && s.board[n]!.color !== color && s.board[n]!.type !== 'k')
    if (freezeSq !== undefined) {
      s.board[freezeSq]!.stunnedUntil = s.halfMove + 2
      addLog(s, `Ледяной Дух заморозил фигуру на ${sqName(freezeSq)}`, 'effect')
    }
  }
  if (buff === 'valkyrie') {
    for (const [df, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const adj = offset(move.to, df, dr)
      if (adj !== null && s.board[adj]?.type === 'p' && s.board[adj]?.color !== color) {
        if (destroyAt(s, adj, color)) addLog(s, `Валькирия снесла пешку на ${sqName(adj)}`, 'effect')
      }
    }
  }
  if (buff === 'goblin_curse') {
    const emptyAdj = neighbors(move.to).find((n) => !s.board[n] && rankOf(n) !== 0 && rankOf(n) !== 7)
    if (emptyAdj !== undefined) {
      s.board[emptyAdj] = { id: newId(s), type: 'p', color }
      addLog(s, `Проклятие гоблинов призвало пешку на ${sqName(emptyAdj)}`, 'effect')
    }
  }
  if (buff === 'boss_bandit') {
    s.board[move.to] = null
    s.board[move.from] = piece
    landing = move.from
    addLog(s, `Главная Бандитка возвращается на ${sqName(move.from)}`, 'effect')
  }
  if (buff === 'mighty_miner') {
    s.bombs.push({ id: newId(s), sq: move.from, owner: color, counter: 3 })
    addLog(s, `Могучий Шахтёр заложил бомбу на ${sqName(move.from)}`, 'effect')
  }

  return { turnEnds: false, piece, captured: target, landing }
}

function dashMoves(s: GameState, pieceId: string): GameMove[] {
  const sq = findPiece(s.board, pieceId)
  const p = sq >= 0 ? s.board[sq] : null
  if (!p || p.type !== 'p' || p.color !== s.turn) return []
  const dir = forward(p.color)
  const out: GameMove[] = []

  for (const dist of [2, 3]) {
    let blocked = false
    for (let i = 1; i < dist; i++) {
      const o = offset(sq, 0, dir * i)
      if (o === null || s.board[o]) {
        blocked = true
        break
      }
    }
    if (blocked) continue

    for (const df of [-1, 0, 1]) {
      const land = offset(sq, df, dir * dist)
      if (land === null || rankOf(land) === lastRank(p.color)) continue
      const t = s.board[land]
      if (df === 0) {
        if (!t) {
          out.push({ from: sq, to: land, flags: '', custom: 'dash' })
        }
      } else {
        if (t && t.color !== p.color && t.type !== 'k') {
          out.push({ from: sq, to: land, flags: 'c', custom: 'dash' })
        }
      }
    }
  }
  return out
}

export function hasDashMoves(s: GameState, sq: number) {
  const p = s.board[sq]
  return p ? dashMoves(s, p.id).length > 0 : false
}

export function getLegalMoves(s: GameState): GameMove[] {
  if (s.result) return []
  const color = s.turn
  const h = s.halfMove
  const ts = s.ts
  let moves: GameMove[]

  if (ts.chain) {
    const qsq = findPiece(s.board, ts.chain.pieceId)
    if (qsq < 0) return []
    moves = neighbors(qsq)
      .filter((n) => s.board[n]?.type === 'p' && s.board[n]?.color !== color)
      .map((n) => ({ from: qsq, to: n, flags: 'c', custom: 'chain' as const }))
  } else {
    const chess = chessFor(s, color, !ts.currentBonus)
    moves = chess.moves({ verbose: true }).map((m) => ({
      from: sqIndex(m.from),
      to: sqIndex(m.to),
      promotion: m.promotion as Exclude<PieceType, 'p' | 'k'> | undefined,
      flags: m.flags,
    }))
    if (ts.buff?.kind === 'bandit_dash' && !ts.currentBonus) moves.push(...dashMoves(s, ts.buff.pieceId))
  }

  const restrict = ts.currentBonus?.restrictPieceId ?? null
  return moves.filter((m) => {
    const piece = s.board[m.from]
    if (!piece || piece.color !== color) return false
    if (isActive(piece.stunnedUntil, h)) return false
    if (restrict && piece.id !== restrict) return false
    const capSq = m.flags.includes('e') ? m.to - 8 * forward(color) : m.to
    const t = s.board[capSq]
    const enemy = t && t.color !== color ? t : null
    if (enemy) {
      if (enemy.type === 'k') return false
      if (isActive(enemy.invisibleUntil, h)) return false
      if (piece.type === 'k' && (s.ts.buff?.kind !== 'inferno_dragon' && isActive(enemy.shieldUntil, h))) return false
    }
    const risky =
      !!m.custom ||
      (enemy && (isActive(enemy.shieldUntil, h) || (s.ts.buff?.kind !== 'inferno_dragon' && isActive(enemy.roninUntil, h)))) ||
      (ts.buff?.kind === 'boss_bandit' && ts.buff.pieceId === piece.id)
    if (risky) {
      const sim = cloneState(s)
      sim.sim = true
      executeMove(sim, m)
      if (inCheck(sim.board, color)) return false
    }
    return true
  })
}

export function performMove(state: GameState, move: GameMove): GameState {
  const s = cloneState(state)
  s.flash = null
  const res = executeMove(s, move)
  s.lastMove = { from: move.from, to: res.landing }
  s.ts.movesMade++
  s.ts.currentBonus = null
  if (res.turnEnds) return endTurn(s)

  const buff = s.ts.buff
  if (move.custom === 'chain' && s.ts.chain) {
    s.ts.chain.remaining--
    if (s.ts.chain.remaining <= 0) s.ts.chain = null
  } else if (
    buff?.kind === 'hero_chain' &&
    buff.pieceId === res.piece.id &&
    res.captured?.type === 'p' &&
    !s.ts.chainUsed
  ) {
    s.ts.chain = { pieceId: res.piece.id, remaining: 3 }
    s.ts.chainUsed = true
    addLog(s, 'Цепной рывок! Выберите соседнюю вражескую пешку', 'effect')
  }
  if (s.ts.chain) {
    if (getLegalMoves(s).length > 0) return s
    s.ts.chain = null
  }

  if (s.ts.movesMade === 1 && buff && buff.pieceId === res.piece.id) {
    if (buff.kind === 'prince') s.ts.bonusQueue.push({ restrictPieceId: buff.pieceId, reason: 'Принц: второй прыжок' })
    if (buff.kind === 'berserker' && res.captured) s.ts.bonusQueue.push({ restrictPieceId: buff.pieceId, reason: 'Берсерк: серия ударов' })
    if (buff.kind === 'hero_cloak' && res.piece.type === 'q')
      s.ts.bonusQueue.push({ restrictPieceId: buff.pieceId, reason: 'Плащ: второй ход ферзя' })
  }

  const pi = s.puddles.findIndex((p) => p.sq === res.landing && p.owner === s.turn)
  if (pi >= 0 && !s.ts.puddleUsed && s.board[res.landing]) {
    s.puddles.splice(pi, 1)
    s.ts.puddleUsed = true
    s.ts.bonusQueue.push({ restrictPieceId: null, reason: 'Лужа Ярости' })
    addLog(s, 'Лужа Ярости дарует бонусный ход!', 'effect')
  }
  return proceed(s)
}

export function proceed(s: GameState): GameState {
  s.ts.chain = null
  while (s.ts.bonusQueue.length) {
    const next = s.ts.bonusQueue.shift()!
    s.ts.currentBonus = next
    if (getLegalMoves(s).length > 0) {
      addLog(s, `Бонусный ход — ${next.reason}`, 'system')
      return s
    }
    s.ts.currentBonus = null
  }
  return endTurn(s)
}

export function endTurn(s: GameState, depth = 0): GameState {
  const color = s.turn
  const opp = other(color)
  s.pending = null
  const kept = []
  for (const c of s.hands[color]) {
    if (CARD_MAP[c.cardId]?.rarity === 'ultra') {
      kept.push(c) // Ультра-карты не сгорают и не убывают в руке
    } else {
      const life = c.life - 1
      if (life <= 0) addLog(s, `Карта «${CARD_MAP[c.cardId].name}» сгорела`, 'danger', color)
      else kept.push({ ...c, life })
    }
  }
  s.hands[color] = kept
  if (s.chaosOpened) s.drawIn[color] = Math.max(0, s.drawIn[color] - 1)

  if (s.collector[opp] && inCheck(s.board, opp)) {
    s.collector[opp] = false
    addLog(s, `Шах! Сборщик эликсира (${COLOR_NAME[opp]}) разрушен — двойного хода не будет`, 'danger', color)
  }

  s.board.forEach((p, sq) => {
    if (p && p.phoenixEggUntil !== undefined && p.phoenixEggUntil <= s.halfMove + 1) {
      const origType = p.phoenixPieceType || 'q'
      p.type = origType
      delete p.phoenixEggUntil
      delete p.phoenixPieceType
      addLog(s, `Яйцо Феникса вылупилось в ${PIECE_NAME[origType]} на ${sqName(sq)}!`, 'effect', p.color)
    }
  })

  s.turn = opp
  s.halfMove++
  s.ts = freshTurn()
  return startTurn(s, depth)
}

export function startTurn(s: GameState, depth = 0): GameState {
  const color = s.turn
  const h = s.halfMove
  const timedKeys = ['shieldUntil', 'invisibleUntil', 'roninUntil', 'stunnedUntil'] as const

  s.board.forEach((p, sq) => {
    if (!p) return
    for (const key of timedKeys) if (p[key] !== undefined && p[key]! <= h) delete p[key]
    if ((p.cloneUntil !== undefined && p.cloneUntil <= h) || (p.skeletonUntil !== undefined && p.skeletonUntil <= h)) {
      s.board[sq] = null
      addLog(s, `${p.cloneUntil !== undefined ? 'Клон' : 'Скелет'} на ${sqName(sq)} рассыпался`, 'effect', p.color)
    }
  })
  s.puddles = s.puddles.filter((p) => p.until > h)

  // Process bungee marks — if it's the owner's turn and a mark's piece still on sq, capture it
  for (const mark of s.bungeeMarks) {
    if (mark.owner !== color) continue
    const piece = s.board[mark.sq]
    if (piece && piece.id === mark.targetPieceId && piece.type !== 'k') {
      // capture the piece
      s.board[mark.sq] = null
      s.captured[mark.owner] = s.captured[mark.owner] || []
      s.captured[mark.owner].push(piece)
      addLog(s, `🎯 ЙИИИ-ХААА! Тарзанка утащила фигуру с ${sqName(mark.sq)}!`, 'effect')
      // remove the mark
      s.bungeeMarks = s.bungeeMarks.filter((m) => m.id !== mark.id)
    }
  }

  const exploded: string[] = []
  for (const bomb of s.bombs) {
    if (bomb.owner !== color) continue
    bomb.counter--
    if (bomb.counter <= 0) {
      exploded.push(bomb.id)
      for (const sq of [bomb.sq, ...neighbors(bomb.sq)]) destroyAt(s, sq, null, true)
      addLog(s, `БАБАХ! Бомба на ${sqName(bomb.sq)} взорвалась`, 'danger', color)
    }
  }
  s.bombs = s.bombs.filter((b) => !exploded.includes(b.id))

  if (!s.classic && !s.chaosOpened && h >= CHAOS_START) {
    s.chaosOpened = true
    s.chaosBannerKey = s.nextId++
    addLog(s, 'ХАОС ОТКРЫТ! Начинается раздача карт.', 'system', null)
  }
  if (!s.classic && s.chaosOpened && s.drawIn[color] <= 0) {
    if (!drawCard(s, color)) addLog(s, `${COLOR_NAME[color]}: рука полна — карта пропущена`, 'system', color)
    s.drawIn[color] = DRAW_EVERY
  }

  if (s.collector[color]) {
    s.collector[color] = false
    s.ts.bonusQueue.push({ restrictPieceId: null, reason: 'Сборщик эликсира' })
    addLog(s, 'Сборщик эликсира: в этот ход у вас 2 хода подряд!', 'effect', color)
  }

  if (getLegalMoves(s).length === 0) {
    if (inCheck(s.board, color)) {
      s.result = { kind: 'mate', winner: other(color) }
      addLog(s, `Мат! Победили ${COLOR_NAME[other(color)].toLowerCase()}`, 'system', null)
    } else if (depth < 2 && s.board.some((p) => p?.color === color && isActive(p.stunnedUntil, h))) {
      addLog(s, `${COLOR_NAME[color]} оглушены и пропускают ход`, 'danger', color)
      return endTurn(s, depth + 1)
    } else {
      s.result = { kind: 'stalemate', winner: null }
      addLog(s, 'Пат! Ничья.', 'system', null)
    }
  }
  return s
}

export function isPromotionMove(s: GameState, from: number, to: number) {
  const p = s.board[from]
  return p?.type === 'p' && rankOf(to) === lastRank(p.color)
}

export type { PieceType }
