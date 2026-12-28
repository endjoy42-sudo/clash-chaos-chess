import { findKing, forward, inCheck, isActive, lastRank, neighbors, offset, other, PIECE_NAME, rankOf, sqName } from './board'
import { addLog, destroyAt, hasDashMoves, newId } from './engine'
import { playBungeeScream } from './sfx'
import type { BuffKind, CardId, Color, GameState, PieceType } from './types'

export interface CardPrompt {
  targets: number[]
  hint: string
  canConfirm: boolean
  options?: { id: string; label: string; description: string }[]
}

interface CardSpec {
  check?: (s: GameState, c: Color) => string | null
  prompt: (s: GameState, c: Color, sel: number[]) => CardPrompt
  autoApply?: (sel: number[]) => boolean
  apply: (s: GameState, c: Color, sel: number[], option?: string) => string | null
  consumesMove?: boolean
}

const squares = (s: GameState, pred: (sq: number) => boolean) =>
  s.board.map((_, i) => i).filter((sq) => pred(sq))

const own = (s: GameState, c: Color, types: PieceType[]) =>
  squares(s, (sq) => {
    const p = s.board[sq]
    return !!p && p.color === c && types.includes(p.type)
  })

const visibleEnemy = (s: GameState, c: Color, sq: number) => {
  const p = s.board[sq]
  return !!p && p.color !== c && !isActive(p.invisibleUntil, s.halfMove)
}

const NON_KING: PieceType[] = ['p', 'n', 'b', 'r', 'q']
const OFFICERS: PieceType[] = ['n', 'b', 'r', 'q']
const LIGHT_HEAVY: PieceType[] = ['n', 'b', 'r']

function pick(hint: string, targets: number[]): CardPrompt {
  return { targets, hint: targets.length ? hint : 'Нет подходящих целей — отмените карту', canConfirm: false }
}

function buffSpec(types: PieceType[], kind: BuffKind, hint: string, extra?: (s: GameState, sq: number) => void): CardSpec {
  return {
    check: (s, c) => (own(s, c, types).length ? null : 'Нет подходящих фигур'),
    prompt: (s, c) => pick(hint, own(s, c, types)),
    autoApply: (sel) => sel.length === 1,
    apply: (s, c, sel) => {
      const p = s.board[sel[0]]!
      s.ts.buff = { kind, pieceId: p.id }
      extra?.(s, sel[0])
      addLog(s, `Усиление получает ${PIECE_NAME[p.type].toLowerCase()} на ${sqName(sel[0])}`, 'effect')
      return null
    },
  }
}

function markSpec(hint: string, mark: (s: GameState, sq: number) => void, filter?: (s: GameState, sq: number) => boolean): CardSpec {
  const targets = (s: GameState, c: Color) => own(s, c, ['p']).filter((sq) => !filter || filter(s, sq))
  return {
    check: (s, c) => (targets(s, c).length ? null : 'Нет подходящих пешек'),
    prompt: (s, c) => pick(hint, targets(s, c)),
    autoApply: (sel) => sel.length === 1,
    apply: (s, _c, sel) => {
      mark(s, sel[0])
      return null
    },
  }
}

function barrelOptions(s: GameState, c: Color, sq: number) {
  const out: { target: number; landing: number }[] = []
  const dir = forward(c)
  for (const df of [-1, 0, 1]) {
    const t = offset(sq, df, dir)
    if (t === null || !visibleEnemy(s, c, t)) continue
    const l = offset(t, df, dir)
    if (l !== null && !s.board[l] && rankOf(l) !== lastRank(c)) out.push({ target: t, landing: l })
  }
  return out
}

function musketeerShots(s: GameState, c: Color, sq: number) {
  const out: number[] = []
  for (const [df, dr] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    let cur = offset(sq, df, dr)
    while (cur !== null && !s.board[cur]) cur = offset(cur, df, dr)
    if (cur !== null && s.board[cur]!.type !== 'k' && visibleEnemy(s, c, cur)) out.push(cur)
  }
  return out
}

function lineBetween(a: number, b: number): number[] | null {
  const fa = a % 8,
    ra = Math.floor(a / 8),
    fb = b % 8,
    rb = Math.floor(b / 8)
  if (fa !== fb && ra !== rb) return null
  const df = Math.sign(fb - fa),
    dr = Math.sign(rb - ra)
  const out: number[] = []
  let cur = offset(a, df, dr)
  while (cur !== null && cur !== b) {
    out.push(cur)
    cur = offset(cur, df, dr)
  }
  return out
}

function lineBetweenAny(a: number, b: number): number[] | null {
  const fa = a % 8,
    ra = Math.floor(a / 8),
    fb = b % 8,
    rb = Math.floor(b / 8)
  if (fa !== fb && ra !== rb && Math.abs(fb - fa) !== Math.abs(rb - ra)) return null
  const df = Math.sign(fb - fa),
    dr = Math.sign(rb - ra)
  const out: number[] = []
  let cur = offset(a, df, dr)
  while (cur !== null && cur !== b) {
    out.push(cur)
    cur = offset(cur, df, dr)
  }
  return out
}

function queenShots(s: GameState, c: Color, sq: number) {
  const out: number[] = []
  for (const [df, dr] of [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [1, -1], [-1, 1], [-1, -1],
  ]) {
    let cur = offset(sq, df, dr)
    while (cur !== null && !s.board[cur]) cur = offset(cur, df, dr)
    if (cur !== null && s.board[cur]!.type !== 'k' && visibleEnemy(s, c, cur)) out.push(cur)
  }
  return out
}

function magicArcherTargets(s: GameState, c: Color, sq: number) {
  const out: number[] = []
  for (const [df, dr] of [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [1, -1], [-1, 1], [-1, -1],
  ]) {
    let cur = offset(sq, df, dr)
    while (cur !== null && !s.board[cur]) cur = offset(cur, df, dr)
    if (cur === null) continue
    let beyond = offset(cur, df, dr)
    while (beyond !== null && !s.board[beyond]) beyond = offset(beyond, df, dr)
    if (beyond !== null && s.board[beyond]!.color !== c && s.board[beyond]!.type !== 'k') {
      out.push(beyond)
    }
  }
  return out
}

function goblinsteinPairs(s: GameState, c: Color) {
  const pieces = own(s, c, NON_KING)
  const pairs: [number, number][] = []
  for (let i = 0; i < pieces.length; i++) {
    for (let j = i + 1; j < pieces.length; j++) {
      const a = pieces[i], b = pieces[j]
      const line = lineBetweenAny(a, b)
      if (line && line.length > 0) {
        const hasEnemy = line.some((sq) => {
          const p = s.board[sq]
          return p && p.color !== c && p.type !== 'k'
        })
        if (hasEnemy) pairs.push([a, b])
      }
    }
  }
  return pairs
}

function stunTargets(s: GameState, c: Color, rookSq: number) {
  const king = findKing(s.board, c)
  const line = lineBetween(rookSq, king)
  if (!line) return null
  return line.filter((sq) => visibleEnemy(s, c, sq) && s.board[sq]!.type !== 'k')
}

function queenSquare(s: GameState, c: Color) {
  const qs = own(s, c, ['q'])
  return qs.find((sq) => s.board[sq]!.cloneUntil === undefined) ?? qs[0] ?? -1
}

function pawnAttacks(c: Color, sq: number) {
  return [-1, 1].map((df) => offset(sq, df, forward(c))).filter((n): n is number => n !== null)
}

function skeletonSquares(s: GameState, c: Color) {
  const enemyKing = findKing(s.board, other(c))
  return neighbors(findKing(s.board, c)).filter(
    (sq) => !s.board[sq] && rankOf(sq) !== 0 && rankOf(sq) !== 7 && !pawnAttacks(c, sq).includes(enemyKing),
  )
}

const mirrorOf = (sq: number) => Math.floor(sq / 8) * 8 + (7 - (sq % 8))

function hogJumps(s: GameState, sq: number) {
  const out: number[] = []
  for (const [df, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const mid = offset(sq, df, dr)
    const land = mid !== null ? offset(mid, df, dr) : null
    if (mid !== null && s.board[mid] && land !== null && !s.board[land]) out.push(land)
  }
  return out
}

export const CARD_SPECS: Record<CardId, CardSpec> = {
  barbarian_barrel: {
    check: (s, c) => (own(s, c, ['p']).some((sq) => barrelOptions(s, c, sq).length) ? null : 'Бочке некуда катиться'),
    prompt: (s, c, sel) =>
      sel.length === 0
        ? pick('Выберите свою пешку', own(s, c, ['p']).filter((sq) => barrelOptions(s, c, sq).length))
        : pick('Выберите фигуру, через которую катится бочка', barrelOptions(s, c, sel[0]).map((o) => o.target)),
    autoApply: (sel) => sel.length === 2,
    apply: (s, c, sel) => {
      const opt = barrelOptions(s, c, sel[0]).find((o) => o.target === sel[1])
      if (!opt) return 'Неверная цель'
      const pawn = s.board[sel[0]]!
      s.board[sel[0]] = null
      s.board[opt.landing] = pawn
      const jumped = s.board[opt.target]!
      if (jumped.type === 'p' && destroyAt(s, opt.target, c))
        addLog(s, `Бочка раздавила пешку на ${sqName(opt.target)} и докатилась до ${sqName(opt.landing)}`, 'effect')
      else addLog(s, `Бочка перекатилась через ${PIECE_NAME[jumped.type].toLowerCase()} на ${sqName(opt.landing)}`, 'effect')
      return null
    },
  },
  guard_shields: {
    check: (s, c) => (own(s, c, ['p']).length ? null : 'Нет пешек'),
    prompt: (s, c, sel) => ({
      targets: own(s, c, ['p']).filter((sq) => !sel.includes(sq) && s.board[sq]!.shieldUntil !== Infinity),
      hint: `Выберите до 3 пешек (${sel.length}/3), затем «Применить»`,
      canConfirm: sel.length > 0,
    }),
    autoApply: (sel) => sel.length === 3,
    apply: (s, _c, sel) => {
      if (!sel.length) return 'Выберите хотя бы одну пешку'
      for (const sq of sel) s.board[sq]!.shieldUntil = Infinity
      addLog(s, `Постоянные щиты: ${sel.map(sqName).join(', ')}`, 'effect')
      return null
    },
  },
  royal_recruits: {
    check: (s, c) => (own(s, c, ['p']).length ? null : 'Нет пешек'),
    prompt: () => ({ targets: [], hint: 'Все ваши пешки получат щит на 3 круга', canConfirm: true }),
    apply: (s, c) => {
      for (const sq of own(s, c, ['p'])) {
        const p = s.board[sq]!
        p.shieldUntil = Math.max(p.shieldUntil ?? 0, s.halfMove + 6)
      }
      addLog(s, 'Рекруты подняли щиты: все пешки защищены', 'effect')
      return null
    },
  },
  bandit_dash: {
    check: (s, c) => (own(s, c, ['p']).some((sq) => hasDashMoves(s, sq)) ? null : 'Ни одна пешка не может сделать рывок'),
    prompt: (s, c) => pick('Выберите пешку для рывка', own(s, c, ['p']).filter((sq) => hasDashMoves(s, sq))),
    autoApply: (sel) => sel.length === 1,
    apply: (s, _c, sel) => {
      s.ts.buff = { kind: 'bandit_dash', pieceId: s.board[sel[0]]!.id }
      addLog(s, `Пешка на ${sqName(sel[0])} готовится к рывку`, 'effect')
      return null
    },
  },
  miner: {
    check: (s, c) => (own(s, c, ['p']).length ? null : 'Нет пешек'),
    prompt: (s, c, sel) => {
      if (!sel.length) return pick('Выберите пешку, которая зароется', own(s, c, ['p']))
      const [lo, hi] = c === 'w' ? [1, 4] : [3, 6]
      return pick('Выберите пустое поле на своей половине', squares(s, (sq) => !s.board[sq] && rankOf(sq) >= lo && rankOf(sq) <= hi))
    },
    autoApply: (sel) => sel.length === 2,
    apply: (s, _c, sel) => {
      s.board[sel[1]] = s.board[sel[0]]
      s.board[sel[0]] = null
      addLog(s, `Шахтёр прокопал туннель ${sqName(sel[0])} → ${sqName(sel[1])}`, 'effect')
      return null
    },
  },
  elixir_golem: markSpec(
    'Выберите пешку-голема',
    (s, sq) => {
      s.board[sq]!.golem = true
      addLog(s, `Пешка на ${sqName(sq)} наполнена эликсиром`, 'effect')
    },
    (s, sq) => !s.board[sq]!.golem,
  ),
  royal_ghost: buffSpec(['p'], 'royal_ghost', 'Выберите пешку-призрака', (s, sq) => {
    s.board[sq]!.invisibleUntil = s.halfMove + 4
  }),
  lumberjack: markSpec(
    'Выберите пешку-дровосека',
    (s, sq) => {
      s.board[sq]!.lumberjack = true
      addLog(s, `Дровосек занял пост на ${sqName(sq)}`, 'effect')
    },
    (s, sq) => !s.board[sq]!.lumberjack,
  ),
  spirit_empress: markSpec(
    'Выберите пешку на своей половине',
    (s, sq) => {
      const p = s.board[sq]!
      p.type = 'n'
      delete p.roninUntil
      delete p.golem
      delete p.lumberjack
      addLog(s, `Императрица Духов превратила пешку на ${sqName(sq)} в коня`, 'effect')
    },
    (s, sq) => {
      const r = rankOf(sq)
      return s.board[sq]!.color === 'w' ? r <= 3 : r >= 4
    },
  ),
  ronin: markSpec('Выберите пешку для стойки', (s, sq) => {
    s.board[sq]!.roninUntil = s.halfMove + 2
    addLog(s, `Пешка на ${sqName(sq)} принимает стойку Ронина`, 'effect')
  }),
  prince: buffSpec(LIGHT_HEAVY, 'prince', 'Выберите коня, слона или ладью для 2 ходов'),
  dark_prince: buffSpec(LIGHT_HEAVY, 'dark_prince', 'Выберите коня, слона или ладью Тёмного Принца'),
  witch: buffSpec(NON_KING, 'witch', 'Выберите фигуру для ведьмы'),
  musketeer: {
    consumesMove: true,
    check: (s, c) => (own(s, c, ['b']).some((sq) => musketeerShots(s, c, sq).length) ? null : 'Нет открытых линий для выстрела'),
    prompt: (s, c, sel) =>
      sel.length === 0
        ? pick('Выберите слона-стрелка', own(s, c, ['b']).filter((sq) => musketeerShots(s, c, sq).length))
        : pick('Выберите цель выстрела', musketeerShots(s, c, sel[0])),
    autoApply: (sel) => sel.length === 2,
    apply: (s, c, sel) => {
      const t = s.board[sel[1]]!
      if (destroyAt(s, sel[1], c)) addLog(s, `Выстрел мушкетёра уничтожил: ${PIECE_NAME[t.type].toLowerCase()} на ${sqName(sel[1])}`, 'effect')
      return null
    },
  },
  magic_archer: {
    check: (s, c) => (own(s, c, NON_KING).some((sq) => magicArcherTargets(s, c, sq).length) ? null : 'Нет целей для пробивного выстрела'),
    prompt: (s, c, sel) =>
      sel.length === 0
        ? pick('Выберите свою фигуру-лучника', own(s, c, NON_KING).filter((sq) => magicArcherTargets(s, c, sq).length))
        : pick('Выберите цель за преградой', magicArcherTargets(s, c, sel[0])),
    autoApply: (sel) => sel.length === 2,
    apply: (s, c, sel) => {
      const t = s.board[sel[1]]!
      if (t.type === 'k') return 'Нельзя атаковать короля'
      if (destroyAt(s, sel[1], c)) {
        addLog(s, `Магический лучник пробил преграду и уничтожил ${PIECE_NAME[t.type].toLowerCase()} на ${sqName(sel[1])}`, 'effect')
      }
      return null
    },
  },
  boss_bandit: buffSpec(LIGHT_HEAVY, 'boss_bandit', 'Выберите коня, слона или ладью Бандитки'),
  elixir_collector: {
    consumesMove: true,
    check: (s, c) => (inCheck(s.board, c) ? 'Нельзя разыграть под шахом' : null),
    prompt: () => ({ targets: [], hint: 'Вы пропустите ход и получите 2 хода в следующий раз', canConfirm: true }),
    apply: (s, c) => {
      s.collector[c] = true
      addLog(s, 'Сборщик эликсира запущен — ход пропущен', 'effect')
      return null
    },
  },
  mirror: {
    check: (s, c) => (own(s, c, NON_KING).some((sq) => !s.board[mirrorOf(sq)]) ? null : 'Все зеркальные поля заняты'),
    prompt: (s, c) => pick('Выберите фигуру для отражения', own(s, c, NON_KING).filter((sq) => !s.board[mirrorOf(sq)])),
    autoApply: (sel) => sel.length === 1,
    apply: (s, c, sel) => {
      const p = s.board[sel[0]]!
      const m = mirrorOf(sel[0])
      s.board[m] = { id: newId(s), type: p.type, color: c, cloneUntil: s.halfMove + 4 }
      addLog(s, `Зеркало создало клона на ${sqName(m)}`, 'effect')
      return null
    },
  },
  mighty_miner: buffSpec(OFFICERS, 'mighty_miner', 'Выберите фигуру Могучего Шахтёра (кроме пешки и короля)'),
  little_prince: {
    check: (s, c) => (queenSquare(s, c) < 0 ? 'Ваш ферзь погиб' : null),
    prompt: (s, c) => pick('Выберите поле рядом с королём', neighbors(findKing(s.board, c)).filter((sq) => !s.board[sq])),
    autoApply: (sel) => sel.length === 1,
    apply: (s, c, sel) => {
      const q = queenSquare(s, c)
      s.board[sel[0]] = s.board[q]
      s.board[q] = null
      addLog(s, `Ферзь телепортирован ${sqName(q)} → ${sqName(sel[0])}`, 'effect')
      return null
    },
  },
  skeleton_king: {
    check: (s, c) => (skeletonSquares(s, c).length ? null : 'Вокруг короля нет места'),
    prompt: () => ({ targets: [], hint: 'Скелеты появятся вокруг вашего короля', canConfirm: true }),
    apply: (s, c) => {
      const spots = skeletonSquares(s, c).sort((a, b) => ((a * 73 + s.nextId * 31) % 97) - ((b * 73 + s.nextId * 31) % 97)).slice(0, 3)
      for (const sq of spots) s.board[sq] = { id: newId(s), type: 'p', color: c, skeletonUntil: s.halfMove + 4 }
      addLog(s, `Король Скелетов призвал ${spots.length} скелет(а)`, 'effect')
      return null
    },
  },
  goblinstein: {
    check: (s, c) => (goblinsteinPairs(s, c).length ? null : 'Нет пар своих фигур на одной прямой с врагами между ними'),
    prompt: (s, c, sel) => {
      const pairs = goblinsteinPairs(s, c)
      if (sel.length === 0) {
        const firsts = Array.from(new Set(pairs.map((p) => p[0])))
        return pick('Выберите первую свою фигуру', firsts)
      }
      const seconds = pairs.filter((p) => p[0] === sel[0]).map((p) => p[1])
      return pick('Выберите вторую свою фигуру на той же прямой', seconds)
    },
    autoApply: (sel) => sel.length === 2,
    apply: (s, c, sel) => {
      const line = lineBetweenAny(sel[0], sel[1])
      if (!line) return 'Неверная линия'
      let affected = 0
      for (const sq of line) {
        const p = s.board[sq]
        if (!p || p.color === c || p.type === 'k') continue
        if (p.type === 'p') {
          destroyAt(s, sq, c)
          affected++
        } else {
          p.stunnedUntil = s.halfMove + 2
          affected++
        }
      }
      addLog(s, `Электрическая дуга Гоблинштейна между ${sqName(sel[0])} и ${sqName(sel[1])} поразила целей: ${affected}`, 'effect')
      return null
    },
  },
  heroic_queen: {
    check: (s, c) => (queenSquare(s, c) < 0 ? 'Ваш ферзь погиб' : null),
    prompt: (s, c, sel) => {
      const q = queenSquare(s, c)
      if (sel.length === 0) {
        return {
          targets: [],
          hint: 'Выберите режим Королевы лучниц',
          canConfirm: false,
          options: [
            { id: 'cloak', label: 'Стелс (невидимость)', description: 'Невидимость на 1 ход (нельзя срубить)' },
            { id: 'shot', label: 'Дальний выстрел', description: 'Дальний выстрел по линии без перемещения' },
          ],
        }
      }
      return pick('Выберите цель для выстрела', queenShots(s, c, q))
    },
    autoApply: (sel) => sel.length === 1,
    apply: (s, c, sel, option) => {
      const q = queenSquare(s, c)
      const queen = s.board[q]!
      if (option === 'cloak') {
        queen.invisibleUntil = s.halfMove + 2
        s.ts.buff = { kind: 'hero_cloak', pieceId: queen.id }
        addLog(s, 'Королева лучниц ушла в стелс-невидимость на 1 ход', 'effect')
      } else if (option === 'shot' || (sel.length === 1 && !option)) {
        const targetSq = sel[0] ?? queenShots(s, c, q)[0]
        if (targetSq === undefined) return 'Нет целей для выстрела'
        const t = s.board[targetSq]!
        if (t.type === 'k') return 'Нельзя стрелять в короля'
        if (destroyAt(s, targetSq, c)) {
          addLog(s, `Королева лучниц поразила выстрелом: ${PIECE_NAME[t.type].toLowerCase()} на ${sqName(targetSq)}`, 'effect')
        }
      } else return 'Выберите режим или цель'
      return null
    },
  },

  valkyrie: buffSpec(OFFICERS, 'valkyrie', 'Выберите фигуру для кругового удара Валькирии'),
  goblin_curse: buffSpec(OFFICERS, 'goblin_curse', 'Выберите фигуру для Гоблинского Проклятия'),
  the_log: {
    prompt: (s, c) => pick('Выберите любую фигуру на нужной вертикали', squares(s, (sq) => !!s.board[sq])),
    autoApply: (sel) => sel.length === 1,
    apply: (s, c, sel) => {
      const file = sel[0] % 8
      const dir = forward(c)
      const ranks = c === 'w' ? [6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6]
      let hits = 0
      for (const r of ranks) {
        const sq = r * 8 + file
        const p = s.board[sq]
        if (!p || p.color === c) continue
        if (p.shieldUntil) { delete p.shieldUntil; hits++ }
        const backSq = offset(sq, 0, dir)
        if (p.type === 'p' && backSq !== null && !s.board[backSq] && rankOf(backSq) !== 0 && rankOf(backSq) !== 7) {
          s.board[backSq] = p
          s.board[sq] = null
          hits++
        }
      }
      addLog(s, `Бревно прокатилось по вертикали ${String.fromCharCode(97 + file)} (задето целей: ${hits})`, 'effect')
      return null
    },
  },

  ice_spirit: buffSpec(['p', 'n', 'b'], 'ice_spirit', 'Выберите пешку, коня или слона с Ледяным Духом'),
  inferno_dragon: buffSpec(['b', 'r'], 'inferno_dragon', 'Выберите слона или ладью Пламенного Дракона', (s, sq) => {
    s.board[sq]!.inferno = true
  }),
  tornado: {
    prompt: () => pick('Выберите центр Торнадо', Array.from({ length: 64 }, (_, i) => i)),
    autoApply: (sel) => sel.length === 1,
    apply: (s, c, sel) => {
      const center = sel[0]
      let pulled = 0
      const zone: number[] = []
      for (let r = Math.max(0, Math.floor(center / 8) - 1); r <= Math.min(7, Math.floor(center / 8) + 1); r++) {
        for (let f = Math.max(0, (center % 8) - 1); f <= Math.min(7, (center % 8) + 1); f++) {
          const sq = r * 8 + f
          if (sq !== center) zone.push(sq)
        }
      }
      for (const sq of zone) {
        const p = s.board[sq]
        if (!p || p.color === c || p.type === 'k') continue
        const df = Math.sign((center % 8) - (sq % 8))
        const dr = Math.sign(Math.floor(center / 8) - Math.floor(sq / 8))
        const dest = offset(sq, df, dr)
        if (dest !== null && !s.board[dest] && rankOf(dest) !== 0 && rankOf(dest) !== 7) {
          const boardCopy = [...s.board]
          boardCopy[dest] = p
          boardCopy[sq] = null
          if (!inCheck(boardCopy, p.color)) {
            s.board[dest] = p
            s.board[sq] = null
            pulled++
          }
        }
      }
      addLog(s, `Торнадо стянуло фигуры к ${sqName(center)} (перемещено: ${pulled})`, 'effect')
      return null
    },
  },
  graveyard: {
    prompt: (s, c) => pick('Выберите центр Кладбища', squares(s, (sq) => neighbors(sq).some((n) => !s.board[n] && rankOf(n) !== 0 && rankOf(n) !== 7 && !pawnAttacks(c, n).includes(findKing(s.board, other(c)))))),
    autoApply: (sel) => sel.length === 1,
    apply: (s, c, sel) => {
      const ek = findKing(s.board, other(c))
      const spots = neighbors(sel[0]).filter((n) => !s.board[n] && rankOf(n) !== 0 && rankOf(n) !== 7 && !pawnAttacks(c, n).includes(ek)).slice(0, 2)
      if (!spots.length) return 'Нет места для скелетов'
      for (const sq of spots) s.board[sq] = { id: newId(s), type: 'p', color: c, skeletonUntil: s.halfMove + 4 }
      addLog(s, `Кладбище призвало ${spots.length} скелет(а) возле ${sqName(sel[0])}`, 'effect')
      return null
    },
  },
  hog_rider: {
    check: (s, c) => (own(s, c, ['n', 'r']).some((sq) => hogJumps(s, sq).length) ? null : 'Нет фигуры для прыжка через препятствие'),
    prompt: (s, c, sel) =>
      sel.length === 0
        ? pick('Выберите коня или ладью', own(s, c, ['n', 'r']).filter((sq) => hogJumps(s, sq).length))
        : pick('Выберите поле приземления', hogJumps(s, sel[0])),
    autoApply: (sel) => sel.length === 2,
    apply: (s, _c, sel) => {
      if (!hogJumps(s, sel[0]).includes(sel[1])) return 'Невозможно перепрыгнуть'
      s.board[sel[1]] = s.board[sel[0]]
      s.board[sel[0]] = null
      addLog(s, `Всадник на Кабане перепрыгнул на ${sqName(sel[1])}`, 'effect')
      return null
    },
  },
  fisherman: {
    check: (s, c) => {
      const hasTarget = own(s, c, ['p']).some((fSq) => {
        for (const [df, dr] of [[-1,0],[1,0],[0,-1],[0,1]]) {
          const d1 = offset(fSq, df, dr)
          const d2 = d1 !== null ? offset(d1, df, dr) : null
          const d3 = d2 !== null ? offset(d2, df, dr) : null

          if (d1 !== null && !s.board[d1] && d2 !== null) {
            const tp = s.board[d2]
            if (tp && tp.color !== c && tp.type === 'p') {
              const copy = [...s.board]; copy[d1] = tp; copy[d2] = null
              if (!inCheck(copy, tp.color) && !inCheck(copy, other(c))) return true
            }
          }
          if (d1 !== null && !s.board[d1] && d2 !== null && !s.board[d2] && d3 !== null) {
            const tp = s.board[d3]
            if (tp && tp.color !== c && tp.type === 'p') {
              const copy = [...s.board]; copy[d1] = tp; copy[d3] = null
              if (!inCheck(copy, tp.color) && !inCheck(copy, other(c))) return true
            }
          }
        }
        return false
      })
      return hasTarget ? null : 'Нет вражеской пешки на 2-3 клетки по прямой от вашей пешки'
    },
    prompt: (s, c, sel) => {
      const getTargets = (fSq: number) => {
        const res: number[] = []
        for (const [df, dr] of [[-1,0],[1,0],[0,-1],[0,1]]) {
          const d1 = offset(fSq, df, dr)
          const d2 = d1 !== null ? offset(d1, df, dr) : null
          const d3 = d2 !== null ? offset(d2, df, dr) : null

          if (d1 !== null && !s.board[d1] && d2 !== null) {
            const tp = s.board[d2]
            if (tp && tp.color !== c && tp.type === 'p') {
              const copy = [...s.board]; copy[d1] = tp; copy[d2] = null
              if (!inCheck(copy, tp.color) && !inCheck(copy, other(c))) res.push(d2)
            }
          }
          if (d1 !== null && !s.board[d1] && d2 !== null && !s.board[d2] && d3 !== null) {
            const tp = s.board[d3]
            if (tp && tp.color !== c && tp.type === 'p') {
              const copy = [...s.board]; copy[d1] = tp; copy[d3] = null
              if (!inCheck(copy, tp.color) && !inCheck(copy, other(c))) res.push(d3)
            }
          }
        }
        return res
      }
      if (sel.length === 0) {
        return pick('Выберите свою пешку (Рыбака)', own(s, c, ['p']).filter((sq) => getTargets(sq).length > 0))
      }
      return pick('Выберите вражескую пешку на 2-3 клетки', getTargets(sel[0]))
    },
    autoApply: (sel) => sel.length === 2,
    apply: (s, c, sel) => {
      const [fSq, tSq] = sel
      const fp = s.board[fSq]
      const tp = s.board[tSq]
      if (!fp || fp.type !== 'p' || fp.color !== c || !tp || tp.color === c || tp.type !== 'p') return 'Недопустимая цель'
      const df = Math.sign(fileOf(tSq) - fileOf(fSq))
      const dr = Math.sign(rankOf(tSq) - rankOf(fSq))
      const dest = offset(fSq, df, dr)
      if (dest === null || s.board[dest] || rankOf(dest) === 0 || rankOf(dest) === 7) return 'Клетка перед пешкой занята'
      s.board[dest] = tp
      s.board[tSq] = null
      addLog(s, `Рыбак притянул вражескую пешку с ${sqName(tSq)} вплотную на ${sqName(dest)}!`, 'effect')
      return null
    },
  },
  berserker: {
    check: (s, c) => (own(s, c, ['p', 'n', 'b', 'r', 'q']).length ? null : 'Нет фигур для Берсерка'),
    prompt: (s, c) => pick('Выберите фигуру для ярости Берсерка', own(s, c, ['p', 'n', 'b', 'r', 'q'])),
    autoApply: (sel) => sel.length === 1,
    apply: (s, _c, sel) => {
      const p = s.board[sel[0]]
      if (!p) return 'Выберите фигуру'
      s.ts.buff = { kind: 'berserker', pieceId: p.id }
      addLog(s, `Берсерк активирован на ${sqName(sel[0])} — при взятии получит дополнительный ход!`, 'effect')
      return null
    },
  },
  goblin_giant: {
    check: (s, c) => (own(s, c, ['n', 'b', 'r']).some((sq) => !s.board[sq]?.goblinGiant) ? null : 'Нет коня, слона или ладьи'),
    prompt: (s, c) => pick('Выберите коня, слона или ладью для Гоблина-гиганта', own(s, c, ['n', 'b', 'r']).filter((sq) => !s.board[sq]?.goblinGiant)),
    autoApply: (sel) => sel.length === 1,
    apply: (s, _c, sel) => {
      const p = s.board[sel[0]]
      if (!p || !'nbr'.includes(p.type)) return 'Выберите коня, слона или ладью'
      p.goblinGiant = true
      addLog(s, `Метка Гоблина-гиганта на ${sqName(sel[0])} — при гибели выпрыгнут 2 пешки!`, 'effect')
      return null
    },
  },
  three_musketeers: {
    check: (s, c) => {
      const ok = own(s, c, ['b']).some((bSq) =>
        neighbors(bSq).some((n) => {
          if (s.board[n] || rankOf(n) === 0 || rankOf(n) === 7) return false
          const copy = [...s.board]; copy[n] = { id: 'tmp', type: 'b', color: c }
          return !inCheck(copy, other(c))
        })
      )
      return ok ? null : 'Нет слона со свободной безопасной клеткой рядом'
    },
    prompt: (s, c, sel) => {
      const validSpots = (bSq: number) =>
        neighbors(bSq).filter((n) => {
          if (s.board[n] || rankOf(n) === 0 || rankOf(n) === 7) return false
          const copy = [...s.board]; copy[n] = { id: 'tmp', type: 'b', color: c }
          return !inCheck(copy, other(c))
        })
      if (sel.length === 0) {
        return pick('Выберите своего слона', own(s, c, ['b']).filter((sq) => validSpots(sq).length > 0))
      }
      return pick('Выберите клетку рядом для клона слона', validSpots(sel[0]))
    },
    autoApply: (sel) => sel.length === 2,
    apply: (s, c, sel) => {
      const [bSq, dest] = sel
      const b = s.board[bSq]
      if (!b || b.type !== 'b' || b.color !== c || s.board[dest]) return 'Невозможно призвать слона'
      s.board[dest] = { id: newId(s), type: 'b', color: c }
      addLog(s, `Три мушкетёра! Призван ещё один слон на ${sqName(dest)}`, 'effect')
      return null
    },
  },
  phoenix: {
    check: (s, c) => (own(s, c, ['n', 'b', 'r', 'q']).some((sq) => !s.board[sq]?.phoenixMark) ? null : 'Нет подходящей фигуры для Феникса'),
    prompt: (s, c) => pick('Выберите фигуру для перерождения Феникса', own(s, c, ['n', 'b', 'r', 'q']).filter((sq) => !s.board[sq]?.phoenixMark)),
    autoApply: (sel) => sel.length === 1,
    apply: (s, _c, sel) => {
      const p = s.board[sel[0]]
      if (!p || p.type === 'k' || p.type === 'p') return 'Выберите коня, слона, ладью или ферзя'
      p.phoenixMark = true
      addLog(s, `Метка Феникса на ${sqName(sel[0])} — при гибели оставит Яйцо на 1 ход!`, 'effect')
      return null
    },
  },
  bungee_zombie: {
    check: (s, c) => {
      const enemies = s.board.map((_, i) => i).filter((sq) => {
        const p = s.board[sq];
        return p && p.color !== c && p.type !== "k";
      });
      return enemies.length ? null : "У соперника нет фигур для тарзанки";
    },
    prompt: () => ({
      targets: [],
      hint: "Тарзанка выберет случайную вражескую фигуру (кроме Короля). Если не уйдёт за 1 ход — её утащат!",
      canConfirm: true,
    }),
    apply: (s, c) => {
      const enemies = s.board.map((_, i) => i).filter((sq) => {
        const p = s.board[sq];
        return p && p.color !== c && p.type !== "k";
      });
      if (!enemies.length) return "Нет целей";
      const pickSq = enemies[Math.floor(Math.random() * enemies.length)];
      const target = s.board[pickSq]!;
      s.bungeeMarks.push({ id: s.nextId++, sq: pickSq, owner: c, targetPieceId: target.id });
      playBungeeScream();
      addLog(s, `🎯 Мишень Тарзанки на ${PIECE_NAME[target.type].toLowerCase()} (${sqName(pickSq)})!`, "effect");
      return null;
    },
  },
}
