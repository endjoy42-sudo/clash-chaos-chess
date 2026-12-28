export type Color = 'w' | 'b'
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
export type Rarity = 'common' | 'rare' | 'epic' | 'champion' | 'ultra'
export type CardId =
| 'barbarian_barrel' | 'guard_shields' | 'royal_recruits' | 'bandit_dash' | 'miner'
| 'elixir_golem' | 'royal_ghost' | 'lumberjack' | 'spirit_empress' | 'ronin'
| 'prince' | 'dark_prince' | 'witch' | 'musketeer' | 'magic_archer' | 'boss_bandit'
| 'elixir_collector' | 'mirror' | 'mighty_miner' | 'little_prince' | 'skeleton_king'
| 'goblinstein' | 'heroic_queen' | 'valkyrie' | 'the_log' | 'goblin_curse'
| 'tornado' | 'ice_spirit' | 'graveyard' | 'hog_rider' | 'inferno_dragon'
| 'fisherman' | 'berserker' | 'goblin_giant' | 'three_musketeers' | 'phoenix'
| 'bungee_zombie'
export interface Piece { id: string; type: PieceType; color: Color; shieldUntil?: number; invisibleUntil?: number; roninUntil?: number; stunnedUntil?: number; cloneUntil?: number; skeletonUntil?: number; golem?: boolean; lumberjack?: boolean; berserker?: boolean; goblinGiant?: boolean; phoenixMark?: boolean; phoenixEggUntil?: number; phoenixPieceType?: PieceType; infernoDragon?: boolean; lastMovedHalfMove?: number }
/** 64 squares, index = rank * 8 + file, rank 0 is "1", file 0 is "a". */
export type Board = (Piece | null)[]
export interface HandCard { uid: string; cardId: CardId; life: number }
export interface Bomb { id: string; sq: number; owner: Color; counter: number }
export interface Puddle { id: string; sq: number; owner: Color; until: number }
export type BuffKind = 'prince' | 'dark_prince' | 'witch' | 'archer' | 'boss_bandit' | 'mighty_miner' | 'bandit_dash' | 'royal_ghost' | 'hero_cloak' | 'hero_chain' | 'valkyrie' | 'ice_spirit' | 'inferno_dragon' | 'goblin_curse' | 'berserker' | 'fisherman'
export interface BonusMove { restrictPieceId: string | null; reason: string }
export interface TurnState { cardPlayed: boolean; movesMade: number; buff: { kind: BuffKind; pieceId: string } | null; bonusQueue: BonusMove[]; currentBonus: BonusMove | null; chain: { pieceId: string; remaining: number } | null; chainUsed: boolean; puddleUsed: boolean }
export interface PendingCard { uid: string; cardId: CardId; selection: number[] }
export type LogTone = 'move' | 'card' | 'effect' | 'system' | 'danger'
export interface LogEntry { id: number; text: string; color: Color | null; tone: LogTone }
export interface GameResult { kind: 'mate' | 'stalemate'; winner: Color | null }
export interface GameState {
board: Board; turn: Color; halfMove: number
castling: { wK: boolean; wQ: boolean; bK: boolean; bQ: boolean }
ep: number | null; hands: Record<Color, HandCard[]>; drawIn: Record<Color, number>
bombs: Bomb[]; puddles: Puddle[]; collector: Record<Color, boolean>; bungeeMarks: { id: number; sq: number; owner: Color; targetPieceId: string }[]
captured: Record<Color, Piece[]>
ts: TurnState; pending: PendingCard | null
lastMove: { from: number; to: number } | null
log: LogEntry[]; result: GameResult | null
chaosOpened: boolean; classic?: boolean; chaosBannerKey: number | null
flash: { id: number; text: string } | null; nextId: number; seed: number
/** Set on throwaway copies used to test move outcomes; suppresses logs and random draws. */
sim?: boolean
}
export interface GameMove { from: number; to: number; promotion?: PieceType; flags: string; custom?: 'dash' | 'chain' }
