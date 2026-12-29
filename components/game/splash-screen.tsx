'use client'
import { useEffect, useState } from 'react'

export function SplashScreen() {
  const [fading, setFading] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setFading(true), 420)
    const t2 = setTimeout(() => setGone(true), 760)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  if (gone) return null

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0b1628] transition-all duration-300 ease-out ${
        fading ? 'pointer-events-none scale-105 opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center gap-4">
        <div className="relative flex size-20 items-center justify-center rounded-3xl border-2 border-amber-400/50 bg-[#132544] shadow-[0_0_40px_rgba(245,158,11,0.28)]">
          <svg viewBox="0 0 64 64" className="size-13 drop-shadow-md">
            <defs>
              <clipPath id="spL"><rect x="0" y="0" width="32" height="64" /></clipPath>
              <clipPath id="spR"><rect x="32" y="0" width="32" height="64" /></clipPath>
            </defs>
            <g clipPath="url(#spL)">
              <circle cx="32" cy="18" r="8" fill="#f8fafc" />
              <path d="M22 30 H42 L39 25 H25 Z" fill="#f8fafc" />
              <path d="M24 30 C23 39, 19 45, 16 50 H48 C45 45, 41 39, 40 30 Z" fill="#f8fafc" />
              <rect x="14" y="50" width="36" height="6" rx="3" fill="#e2e8f0" />
            </g>
            <g clipPath="url(#spR)">
              <circle cx="32" cy="18" r="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
              <path d="M22 30 H42 L39 25 H25 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
              <path d="M24 30 C23 39, 19 45, 16 50 H48 C45 45, 41 39, 40 30 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
              <rect x="14" y="50" width="36" height="6" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            </g>
          </svg>
        </div>
        <span className="font-display text-lg tracking-wider text-amber-300">CHAOSS</span>
        <div className="h-1 w-28 overflow-hidden rounded-full bg-slate-800">
          <div className="h-full w-full origin-left animate-[pulse_0.6s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-amber-400 to-sky-400" />
        </div>
      </div>
    </div>
  )
}
