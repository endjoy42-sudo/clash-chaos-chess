'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'


export function CoachKingAvatar({ mood = 'happy' }: { mood?: 'brilliant' | 'happy' | 'warn' | 'shock' }) {
    const ring =
    mood === 'brilliant'
      ? 'border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.45)]'
      : mood === 'warn'
        ? 'border-amber-400'
        : mood === 'shock'
          ? 'border-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.45)]'
          : 'border-amber-300'

  
  return (
    <span className={cn('inline-flex size-12 shrink-0 overflow-hidden rounded-2xl border-2 bg-blue-950 shadow-md', ring)}>
      <svg viewBox="0 0 80 80" className="size-full"><rect width="80" height="80" fill="#1e3a8a"/><path d="M12 80 C14 60 66 60 68 80Z" fill="#2563eb" stroke="#fbbf24" strokeWidth="3"/><rect x="22" y="26" width="36" height="34" rx="15" fill="#fed7aa" stroke="#9a3412" strokeWidth="2"/><circle cx="31" cy="41" r="3" fill="#0f172a"/><circle cx="49" cy="41" r="3" fill="#0f172a"/><ellipse cx="40" cy="46" rx="5" ry="4" fill="#fb923c"/><path d="M22 52 Q31 46 40 51 Q49 46 58 52 Q52 59 40 55 Q28 59 22 52Z" fill="#9a3412"/><polygon points="20,27 24,11 33,20 40,9 47,20 56,11 60,27" fill="#fbbf24" stroke="#78350f" strokeWidth="2"/><rect x="20" y="24" width="40" height="6" rx="2" fill="#f59e0b"/></svg>
    </span>
  )
}

const BOT_META: Record<string, { file: string; emoji: string; frame: string; badge: string }> = {
  goblin: {
    file: '/avatars/goblin.webp',
    emoji: '👺',
    frame: 'border-emerald-400 bg-gradient-to-b from-emerald-900 to-emerald-950 shadow-[0_3px_0_#065f46]',
    badge: 'ОБЫЧНАЯ',
  },
  knight: {
    file: '/avatars/knight.webp',
    emoji: '⚔️',
    frame: 'border-sky-400 bg-gradient-to-b from-sky-900 to-sky-950 shadow-[0_3px_0_#075985]',
    badge: 'РЕДКАЯ',
  },
  skeleton_king: {
    file: '/avatars/skeleton-king.webp',
    emoji: '💀',
    frame: 'border-fuchsia-400 bg-gradient-to-b from-purple-900 to-slate-950 shadow-[0_3px_0_#6b21a8]',
    badge: 'ЧЕМПИОН',
  },
  heroic_queen: {
    file: '/avatars/heroic-queen.webp',
    emoji: '👑',
    frame: 'border-amber-300 bg-gradient-to-b from-amber-700/80 to-amber-950 shadow-[0_3px_0_#92400e]',
    badge: 'ЧЕМПИОН',
  },
}

export function BotPortrait({ botId, size = 'md' }: { botId: string; size?: 'sm' | 'md' }) {
  const [failed, setFailed] = useState(false)
  const meta = BOT_META[botId] ?? BOT_META.knight
  const cls = size === 'sm' ? 'size-9 text-lg rounded-xl' : 'size-14 text-2xl rounded-2xl'

  return (
    <span className={cn('relative inline-flex shrink-0 items-center justify-center overflow-hidden border-2', cls, meta.frame)}>
      {!failed ? (
        <img
          src={meta.file}
          alt=""
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <span className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">{meta.emoji}</span>
      )}
    </span>
  )
}
