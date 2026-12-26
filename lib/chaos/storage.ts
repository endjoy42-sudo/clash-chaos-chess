import type { TimeControlId } from './settings'
import type { Bomb, GameState, Piece, Puddle } from './types'

export interface ReplayFrame {
  board: (Piece | null)[]
  lastMove: { from: number; to: number } | null
  logText: string
  bombs?: Bomb[]
  puddles?: Puddle[]
  halfMove?: number
}

export interface SavedMatch {
  id: string
  date: string
  mode: 'bot' | 'local' | 'online'
  timeControl?: TimeControlId
  opponent: string
  winner: 'w' | 'b' | 'draw'
  trophyDelta: number
  accuracy?: number
  log: GameState['log']
  frames?: ReplayFrame[]
}

export interface FriendItem {
  id: string
  name: string
  avatar: string
  customAvatar?: string
  rating: number
}

export interface ModeRatings {
  bullet: number
  blitz: number
  rapid: number
  chaos: number
}

export interface PlayerProfile {
  playerId: string
  name: string
  bio?: string
  joinedAt: string
  avatar: string
  customAvatar?: string
  customBanner?: string
  trophies: number
  ratings: ModeRatings
  wins: number
  losses: number
  streak: number
  friends: FriendItem[]
  history: SavedMatch[]
  roleTag?: { text: string; color: string } | null
}

const KEY = 'clash_chaos_profile_v4'
const genId = () => 'CCC-' + Math.random().toString(36).substring(2, 6).toUpperCase()

function createFreshProfile(): PlayerProfile {
  const tgUser = typeof window !== 'undefined'
    ? (window as unknown as { Telegram?: { WebApp?: { initDataUnsafe?: { user?: { first_name?: string; id?: number } } } } }).Telegram?.WebApp?.initDataUnsafe?.user
    : undefined
  const num = Math.floor(1000 + Math.random() * 9000)
  return {
    playerId: tgUser?.id ? `TG-${String(tgUser.id).slice(-5)}` : genId(),
    name: tgUser?.first_name || `Игрок #${num}`,
    bio: '',
    joinedAt: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' }),
    avatar: '🤴',
    trophies: 0,
    ratings: { bullet: 800, blitz: 800, rapid: 800, chaos: 800 },
    wins: 0,
    losses: 0,
    streak: 0,
    friends: [{ id: 'CCC-KING', name: 'RoyalGrandmaster', avatar: '👑', rating: 1850 }],
    history: [],
  }
}

export const DEFAULT_PROFILE: PlayerProfile = { playerId: '', name: 'Игрок', bio: '', joinedAt: '', avatar: '🤴', trophies: 0, ratings: { bullet: 800, blitz: 800, rapid: 800, chaos: 800 }, wins: 0, losses: 0, streak: 0, friends: [{ id: 'CCC-KING', name: 'RoyalGrandmaster', avatar: '👑', rating: 1850 }], history: [] }

export function loadProfile(): PlayerProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) {
      const fresh = createFreshProfile()
      saveProfile(fresh)
      return fresh
    }
    const p = JSON.parse(raw)
    return {
      ...createFreshProfile(),
      ...p,
      playerId: p.playerId || genId(),
      ratings: { bullet: 800, blitz: 800, rapid: 800, chaos: 800, ...(p.ratings ?? {}) },
    }
  } catch {
    return createFreshProfile()
  }
}

export function saveProfile(p: PlayerProfile) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p))
    fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) }).catch(() => {})
  } catch {}
}

export function compressImage(file: File, maxW = 720, maxH = 720, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width, maxH / img.height)
        const w = Math.round(img.width * scale)
        const h = Math.round(img.height * scale)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject()
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = reject
      img.src = String(reader.result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const compressAvatar = (file: File) => compressImage(file, 180, 180, 0.82)
