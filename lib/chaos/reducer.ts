import { COLOR_NAME, inCheck } from './board'
import { CARD_MAP } from './cards'
import { CARD_SPECS, type CardPrompt } from './effects'
import {
  addLog,
  CARD_LIFE,
  CHAOS_START,
  cloneState,
  createInitialState,
  endTurn,
  freshTurn,
  getLegalMoves,
  HAND_LIMIT,
  newId,
  performMove,
  proceed,
  startTurn,
} from './engine'
import type { CardId, Color, GameMove, GameState } from './types'

export type GameAction =
  | { type: 'MOVE'; move: GameMove }
  | { type: 'START_CARD'; uid: string }
  | { type: 'CARD_TARGET'; sq: number }
  | { type: 'CARD_CONFIRM'; option?: string }
  | { type: 'CARD_CANCEL' }
  | { type: 'SKIP_BONUS' }
  | { type: 'RESET'; classic?: boolean; seed?: number }
  | { type: 'SET_DRAFT_HAND'; cards: CardId[] }
  | { type: 'SANDBOX_ADD'; cardId: CardId; color: Color }
  | { type: 'SANDBOX_CHAOS' }
  | { type: 'LOAD_BOARD'; board: (import('./types').Piece | null)[]; turn: Color }
  | { type: 'DISMISS_BANNER' }

export function canPlayCards(s: GameState) {
  return !s.result && !s.ts.cardPlayed && s.ts.movesMade === 0 && !s.ts.chain && !s.ts.currentBonus
}

export function getPrompt(s: GameState): CardPrompt | null {
  if (!s.pending) return null
  return CARD_SPECS[s.pending.cardId].prompt(s, s.turn, s.pending.selection)
}

const flash = (s: GameState, text: string): GameState => ({ ...s, flash: { id: (s.flash?.id ?? 0) + 1, text } })

function applyCard(state: GameState, option?: string): GameState {
  const pending = state.pending
  if (!pending) return state
  const spec = CARD_SPECS[pending.cardId]
  const s = cloneState(state)
  const color = s.turn
  const wasInCheck = inCheck(s.board, color)
  addLog(s, `${COLOR_NAME[color]} разыгрывают «${CARD_MAP[pending.cardId].name}»`, 'card')
  const err = spec.apply(s, color, pending.selection, option)
  if (err) return flash(state, err)
  const nowInCheck = inCheck(s.board, color)
  if (spec.consumesMove) {
    if (nowInCheck) return flash(state, 'Ваш король останется под шахом')
  } else {
    if (nowInCheck && !wasInCheck) return flash(state, 'Этот розыгрыш подставит вашего короля под шах')
    if (getLegalMoves(s).length === 0) return flash(state, 'После розыгрыша у вас не останется ходов')
  }
  s.hands[color] = s.hands[color].filter((c) => c.uid !== pending.uid)
  s.ts.cardPlayed = true
  s.pending = null
  s.flash = null
  return spec.consumesMove ? endTurn(s) : s
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'MOVE': {
      if (state.pending || state.result) return state
      const legal = getLegalMoves(state).find(
        (m) => m.from === action.move.from && m.to === action.move.to && m.promotion === action.move.promotion,
      )
      return legal ? performMove(state, legal) : state
    }
    case 'START_CARD': {
      if (!canPlayCards(state)) return flash(state, 'Карту можно сыграть только до хода фигурой')
      const card = state.hands[state.turn].find((c) => c.uid === action.uid)
      if (!card) return state
      if (state.pending?.uid === card.uid) return { ...state, pending: null }
      const err = CARD_SPECS[card.cardId].check?.(state, state.turn)
      if (err) return flash(state, err)
      return { ...state, pending: { uid: card.uid, cardId: card.cardId, selection: [] }, flash: null }
    }
    case 'CARD_TARGET': {
      const prompt = getPrompt(state)
      if (!state.pending || !prompt?.targets.includes(action.sq)) return state
      const next = { ...state, pending: { ...state.pending, selection: [...state.pending.selection, action.sq] } }
      return CARD_SPECS[next.pending.cardId].autoApply?.(next.pending.selection) ? applyCard(next) : next
    }
    case 'CARD_CONFIRM':
      return applyCard(state, action.option)
    case 'CARD_CANCEL':
      return { ...state, pending: null }
    case 'SKIP_BONUS': {
      if (!state.ts.chain && !state.ts.currentBonus) return state
      const s = cloneState(state)
      if (s.ts.chain) return proceed(s)
      s.ts.bonusQueue = []
      s.ts.currentBonus = null
      addLog(s, 'Бонусный ход пропущен', 'system')
      return endTurn(s)
    }
    case 'SET_DRAFT_HAND': { const s = cloneState(state); s.hands.w = action.cards.slice(0, 2).map((cardId) => ({ uid: newId(s), cardId, life: 2 })); return s }
    case 'RESET':
      return { ...createInitialState(action.seed), classic: Boolean(action.classic) }
    case 'SANDBOX_ADD': {
      const s = cloneState(state)
      const hand = s.hands[action.color]
      if (hand.length >= HAND_LIMIT) hand.shift()
      hand.push({ uid: newId(s), cardId: action.cardId, life: CARD_LIFE })
      addLog(s, `Песочница: «${CARD_MAP[action.cardId].name}» добавлена (${COLOR_NAME[action.color]})`, 'system', action.color)
      return s
    }
    case 'LOAD_BOARD': {
      const s = { ...createInitialState(), board: action.board.map((p) => (p ? { ...p } : null)), turn: action.turn, chaosOpened: true, halfMove: 11 }
      addLog(s, 'Позиция загружена из разбора в редактор', 'system', null)
      return s
    }
    case 'SANDBOX_CHAOS': {
      if (state.halfMove >= CHAOS_START) return flash(state, 'Хаос уже открыт')
      const s = cloneState(state)
      s.classic = false
s.halfMove = s.turn === 'w' ? CHAOS_START : CHAOS_START + 1
      s.ts = freshTurn()
      s.pending = null
      addLog(s, `Песочница: переход к полуходу ${s.halfMove}`, 'system', null)
      return startTurn(s)
    }
    case 'DISMISS_BANNER':
      return { ...state, chaosBannerKey: null }
    default:
      return state
  }
}
