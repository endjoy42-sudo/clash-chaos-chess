import { Chess, type Square } from 'chess.js'
import type { Board, Color, GameState, Piece, PieceType } from './types'

export const FILES = 'abcdefgh'

export const fileOf = (sq: number) => sq % 8
export const rankOf = (sq: number) => Math.floor(sq / 8)
export const sqName = (sq: number) => `${FILES[fileOf(sq)]}${rankOf(sq) + 1}`
export const sqIndex = (name: string) => (Number(name[1]) - 1) * 8 + FILES.indexOf(name[0])
export const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')
export const forward = (c: Color) => (c === 'w' ? 1 : -1)
export const lastRank = (c: Color) => (c === 'w' ? 7 : 0)

export function offset(sq: number, df: number, dr: number): number | null {
  const f = fileOf(sq) + df
  const r = rankOf(sq) + dr
  if (f < 0 || f > 7 || r < 0 || r > 7) return null
  return r * 8 + f
}

export function neighbors(sq: number): number[] {
  const out: number[] = []
  for (let dr = -1; dr <= 1; dr++)
    for (let df = -1; df <= 1; df++) {
      if (!df && !dr) continue
      const n = offset(sq, df, dr)
      if (n !== null) out.push(n)
    }
  return out
}

export const PIECE_NAME: Record<PieceType, string> = {
  p: 'Пешка',
  n: 'Конь',
  b: 'Слон',
  r: 'Ладья',
  q: 'Ферзь',
  k: 'Король',
}

export const PIECE_SHORT: Record<PieceType, string> = {
  p: '',
  n: 'К',
  b: 'С',
  r: 'Л',
  q: 'Ф',
  k: 'Кр',
}

export const COLOR_NAME: Record<Color, string> = { w: 'Белые', b: 'Чёрные' }

export function findKing(board: Board, color: Color): number {
  return board.findIndex((p) => p?.type === 'k' && p.color === color)
}

export function findPiece(board: Board, id: string): number {
  return board.findIndex((p) => p?.id === id)
}

export function isActive(until: number | undefined, halfMove: number) {
  return until !== undefined && until > halfMove
}

export function cloneBoard(board: Board): Board {
  return board.map((p) => (p ? { ...p } : null))
}

type FenInput = Pick<GameState, 'board' | 'castling' | 'ep'>

function castlingString(s: FenInput): string {
  const b = s.board
  const is = (sq: number, type: PieceType, color: Color) => b[sq]?.type === type && b[sq]?.color === color
  let out = ''
  if (s.castling.wK && is(4, 'k', 'w') && is(7, 'r', 'w')) out += 'K'
  if (s.castling.wQ && is(4, 'k', 'w') && is(0, 'r', 'w')) out += 'Q'
  if (s.castling.bK && is(60, 'k', 'b') && is(63, 'r', 'b')) out += 'k'
  if (s.castling.bQ && is(60, 'k', 'b') && is(56, 'r', 'b')) out += 'q'
  return out || '-'
}

export function toFen(s: FenInput, turn: Color, withEp = true): string {
  const rows: string[] = []
  for (let r = 7; r >= 0; r--) {
    let row = ''
    let empty = 0
    for (let f = 0; f < 8; f++) {
      const p = s.board[r * 8 + f]
      if (!p) {
        empty++
        continue
      }
      if (empty) {
        row += empty
        empty = 0
      }
      row += p.color === 'w' ? p.type.toUpperCase() : p.type
    }
    if (empty) row += empty
    rows.push(row)
  }
  const ep = withEp && s.ep !== null ? sqName(s.ep) : '-'
  return `${rows.join('/')} ${turn} ${castlingString(s)} ${ep} 0 1`
}

export function chessFor(s: FenInput, turn: Color, withEp = true): Chess {
  return new Chess(toFen(s, turn, withEp), { skipValidation: true })
}

export function inCheck(board: Board, color: Color): boolean {
  const king = findKing(board, color)
  if (king < 0) return false
  const chess = new Chess(toFen({ board, castling: { wK: false, wQ: false, bK: false, bQ: false }, ep: null }, color), {
    skipValidation: true,
  })
  return chess.isAttacked(sqName(king) as Square, other(color))
}

let idSeq = 0
export function makePiece(type: PieceType, color: Color, id?: string): Piece {
  return { id: id ?? `p${idSeq++}`, type, color }
}

export function initialBoard(): Board {
  const board: Board = Array(64).fill(null)
  const back: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']
  for (let f = 0; f < 8; f++) {
    board[f] = makePiece(back[f], 'w', `w${back[f]}${f}`)
    board[8 + f] = makePiece('p', 'w', `wp${f}`)
    board[48 + f] = makePiece('p', 'b', `bp${f}`)
    board[56 + f] = makePiece(back[f], 'b', `b${back[f]}${f}`)
  }
  return board
}
