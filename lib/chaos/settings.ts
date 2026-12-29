export type BoardThemeId = 'royal' | 'classic' | 'bone' | 'lava' | 'frozen'
export type ArenaBgId = 'default' | 'castle' | 'elixir' | 'legendary' | 'custom'
export type TimeControlId = 'none' | '1m' | '3m' | '10m'
export type SoundThemeId = 'arena' | 'classic' | 'arcade'
export type UiThemeId = 'royale' | 'legacy'

export interface GameSettings {
  uiTheme: UiThemeId
  boardTheme: BoardThemeId
  arenaBg: ArenaBgId
  customBg?: string
  bgDim: number
  flair: string
  showCoords: boolean
  confirmMove: boolean
  autoQueen: boolean
  premoves: boolean
  sandevistan: boolean
  trailStyle: 'sandevistan' | 'crimson' | 'emperor' | 'pucci' | 'gravity' | 'emperor' | 'pucci'
  timeControl: TimeControlId
  modeCategory: 'chaos' | 'bullet' | 'blitz' | 'rapid'
  soundTheme: SoundThemeId
  quickPhrases?: string[]
  pieceSkin?: 'classic' | 'newyear'
}

export const BOARD_THEMES: Record<BoardThemeId, { name: string; light: string; dark: string }> = {
  royal: { name: 'Королевская арена', light: '#e8eef5', dark: '#4a76a8' },
  classic: { name: 'Классика Chess.com', light: '#eeeed2', dark: '#769656' },
  bone: { name: 'Костяная Яма', light: '#e6dcc8', dark: '#8c6d53' },
  lava: { name: 'Пекка Плейхаус', light: '#f3d5c8', dark: '#993b3b' },
  frozen: { name: 'Замёрзший лёд', light: '#e8f4fc', dark: '#5b92b8' },
}

export const ARENA_BACKGROUNDS: Record<ArenaBgId, { name: string; style: string }> = {
  default: { name: 'Королевская арена (CR)', style: '' },
  castle: { name: 'Королевский Замок', style: 'radial-gradient(circle at 50% 0%, #2563eb 0%, #0f2147 65%, #081229 100%)' },
  elixir: { name: 'Эликсирная Долина', style: 'radial-gradient(circle at 50% 0%, #7e22ce 0%, #2e1065 60%, #0d071a 100%)' },
  legendary: { name: 'Легендарная Лига', style: 'radial-gradient(circle at 50% 0%, #b45309 0%, #451a03 60%, #140902 100%)' },
  custom: { name: 'Свой фон из галереи', style: '' },
}

export const FLAIRS = [
  { id: 'crown', icon: '👑', label: 'Король Арены' },
  { id: 'brilliant', icon: '‼️', label: 'Бриллиант' },
  { id: 'blunder', icon: '⁉️', label: 'Мастер Зевка' },
  { id: 'pekka', icon: '⚔️', label: 'П.Е.К.К.А.' },
  { id: 'elixir', icon: '🧪', label: 'Эликсир' },
  { id: 'skull', icon: '💀', label: 'Король Скелетов' },
  { id: 'fire', icon: '🔥', label: 'На серии' },
  { id: 'hog', icon: '🐗', label: 'Всадник' },
  { id: 'gm', icon: '🏆', label: 'Чемпион' },
]

export const TIME_CONTROLS: { id: TimeControlId; label: string; short: string; seconds: number }[] = [
  { id: 'none', label: 'Без часов (Хаос)', short: 'Хаос', seconds: 0 },
  { id: '1m', label: '1 мин (Пуля)', short: 'Пуля', seconds: 60 },
  { id: '3m', label: '3 мин (Блиц)', short: 'Блиц', seconds: 180 },
  { id: '10m', label: '10 мин (Рапид)', short: 'Рапид', seconds: 600 },
]

const SETTINGS_KEY = 'clash_chaos_settings_v2'

export const DEFAULT_SETTINGS: GameSettings = {
  uiTheme: 'royale',
  boardTheme: 'royal',
  arenaBg: 'default',
  bgDim: 55,
  flair: '👑',
  showCoords: true,
  confirmMove: false,
  autoQueen: false,
  premoves: true,
  sandevistan: true,
  trailStyle: 'crimson',
  timeControl: 'none',
  modeCategory: 'chaos',
  soundTheme: 'arena',
}

export function loadSettings(): GameSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY)
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS
  } catch { return DEFAULT_SETTINGS }
}

export function saveSettings(s: GameSettings) {
  if (typeof window === 'undefined') return
  try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)) } catch {}
}

export const SOUND_THEMES: { id: SoundThemeId; label: string; desc: string }[] = [
  { id: 'arena', label: 'Арена Clash', desc: 'Сочные удары и магия' },
  { id: 'classic', label: 'Классика', desc: 'Деревянный стук доски' },
  { id: 'arcade', label: 'Аркада 8-bit', desc: 'Ретро-синтезатор' },
]
