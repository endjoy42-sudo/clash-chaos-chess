"use client"
import { useState } from "react"
import { cn } from "@/lib/utils"

function KingSvg() {
  return (
    <svg viewBox="0 0 80 80" className="relative z-10 size-full">
      <defs>
        <linearGradient id="kBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3b82f6"/><stop offset="100%" stopColor="#172554"/></linearGradient>
        <linearGradient id="kGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fef08a"/><stop offset="55%" stopColor="#f59e0b"/><stop offset="100%" stopColor="#b45309"/></linearGradient>
      </defs>
      <rect width="80" height="80" fill="url(#kBg)"/>
      <path d="M10 80 C14 58 66 58 70 80Z" fill="#1d4ed8" stroke="#fbbf24" strokeWidth="3"/>
      <rect x="22" y="27" width="36" height="33" rx="14" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.2"/>
      <path d="M25 36 Q31 32 36 36 M44 36 Q49 32 55 36" stroke="#78350f" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <circle cx="31" cy="41" r="2.8" fill="#0f172a"/><circle cx="49" cy="41" r="2.8" fill="#0f172a"/>
      <ellipse cx="40" cy="46" rx="5.5" ry="4" fill="#fb923c"/>
      <path d="M20 52 Q30 45 40 50 Q50 45 60 52 Q53 60 40 55 Q27 60 20 52Z" fill="#92400e" stroke="#451a03" strokeWidth="1.5"/>
      <polygon points="19,28 23,11 33,20 40,8 47,20 57,11 61,28" fill="url(#kGold)" stroke="#78350f" strokeWidth="2.2" strokeLinejoin="round"/>
      <rect x="19" y="24" width="42" height="6" rx="2.5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.8"/>
      <circle cx="40" cy="19" r="3" fill="#ef4444"/>
    </svg>
  )
}

export function CoachKingAvatar({ mood = "happy", size = "md" }: { mood?: "brilliant" | "happy" | "warn" | "shock"; size?: "sm" | "md" | "lg" }) {
  const [err, setErr] = useState(false)
  const ring = mood === "brilliant" ? "border-cyan-300 shadow-[0_3px_0_#0e7490]" : mood === "shock" ? "border-rose-400 shadow-[0_3px_0_#9f1239]" : "border-amber-300 shadow-[0_3px_0_#78350f]"
  const dim = size === "lg" ? "size-16" : size === "sm" ? "size-10" : "size-13"
  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-b-4 bg-blue-950", dim, ring)}>
      {!err ? <img src="/avatars/king-coach.webp" alt="" onError={() => setErr(true)} className="relative z-10 size-full object-cover object-top" /> : <KingSvg />}
    </span>
  )
}

const BOT_META: Record<string, { src: string; emoji: string; frame: string }> = {
  goblin: { src: "/avatars/goblin.webp", emoji: "👺", frame: "border-emerald-400 bg-gradient-to-b from-emerald-600 to-emerald-950 shadow-[0_4px_0_#064e3b]" },
  knight: { src: "/avatars/knight.webp", emoji: "⚔️", frame: "border-sky-300 bg-gradient-to-b from-sky-500 to-blue-950 shadow-[0_4px_0_#0c4a6e]" },
  skeleton_king: { src: "/avatars/skeleton-king.webp", emoji: "💀", frame: "border-fuchsia-400 bg-gradient-to-b from-purple-600 to-slate-950 shadow-[0_4px_0_#581c87]" },
  heroic_queen: { src: "/avatars/heroic-queen.webp", emoji: "👑", frame: "border-amber-300 bg-gradient-to-b from-amber-500 to-amber-950 shadow-[0_4px_0_#78350f]" },
}

export function BotPortrait({ botId, size = "md" }: { botId: string; size?: "sm" | "md" }) {
  const [err, setErr] = useState(false)
  const meta = BOT_META[botId] ?? BOT_META.knight
  const cls = size === "sm" ? "size-10 text-lg rounded-xl" : "size-14 text-2xl rounded-2xl"
  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden border-2 border-b-4", cls, meta.frame)}>
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent" />
      {!err ? <img src={meta.src} alt="" onError={() => setErr(true)} className="relative z-10 size-full object-cover object-top" /> : <span className="relative z-10">{meta.emoji}</span>}
    </span>
  )
}
