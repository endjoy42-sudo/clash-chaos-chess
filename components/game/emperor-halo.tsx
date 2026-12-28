'use client'

import { useEffect, useState } from 'react'

const STEPS = [
  { t: 0.14, delay: 0 },
  { t: 0.28, delay: 40 },
  { t: 0.42, delay: 80 },
  { t: 0.56, delay: 120 },
  { t: 0.70, delay: 160 },
  { t: 0.84, delay: 200 },
  { t: 0.96, delay: 240 },
]

function getLeafPos(t: number) {
  const angle = Math.PI / 2 - t * (Math.PI * 0.88)
  const x = Math.cos(angle) * 32
  const y = Math.sin(angle) * 13
  const dx = -Math.sin(angle) * 32
  const dy = Math.cos(angle) * 13
  const baseDeg = (Math.atan2(dy, dx) * 180) / Math.PI
  return { x, y, baseDeg }
}

export function EmperorHalo({ active, size }: { active: boolean; size: number }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (active) {
      const id = requestAnimationFrame(() => setOpen(true))
      return () => cancelAnimationFrame(id)
    } else {
      setOpen(false)
    }
  }, [active])

  return (
    <div className="pointer-events-none relative">
      <div
        style={{
          width: size * 1.65,
          height: size * 1.65,
          opacity: open ? 0.85 : 0,
          transform: `translate(-50%, -50%) scale(${open ? 1 : 0.65})`,
          transition: 'opacity 360ms ease-out, transform 420ms ease-out',
          background:
            'radial-gradient(circle, rgba(251, 191, 36, 0.75) 0%, rgba(245, 158, 11, 0.45) 45%, rgba(217, 119, 6, 0.12) 68%, transparent 80%)',
        }}
        className="absolute left-0 top-0 rounded-full blur-[4px]"
      />

      <div
        style={{
          width: size * 0.72,
          height: size * 0.36,
          transform: 'translate(-50%, -178%)',
        }}
        className="absolute left-0 top-0 flex items-center justify-center"
      >
        <svg viewBox="-46 -22 92 44" className="relative z-10 size-full overflow-visible">
          <defs>
            <linearGradient id="goldOuter" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
            <linearGradient id="goldInner" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="60%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>

          <g
            style={{
              opacity: open ? 1 : 0,
              transform: `translate(0px, 13px) scale(${open ? 0.85 : 0.3})`,
              transition: 'opacity 180ms ease-out, transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <path d="M-3.5 0 L0 -3.5 L3.5 0 L0 2.5 Z" fill="url(#goldOuter)" stroke="#451a03" strokeWidth="1.1" />
          </g>

          {STEPS.map(({ t, delay }, idx) => {
            const { x, y, baseDeg } = getLeafPos(t)
            const d = open ? delay : (STEPS.length - 1 - idx) * 25
            const scale = 0.65 + Math.sin(t * Math.PI) * 0.16

            return (
              <g key={idx}>
                <g
                  style={{
                    opacity: open ? 1 : 0,
                    transform: `translate(${x}px, ${y}px) rotate(${open ? baseDeg : baseDeg + 25}deg) scale(${open ? scale : 0.2})`,
                    transition: `opacity 200ms ease-out ${d}ms, transform 280ms cubic-bezier(0.22, 1, 0.36, 1) ${d}ms`,
                  }}
                >
                  <path
                    d="M0 0 C3.5 -5 11 -5.5 15.5 -1 C11 2.5 4 2.5 0 0 Z"
                    transform="rotate(14)"
                    fill="url(#goldOuter)"
                    stroke="#451a03"
                    strokeWidth="1.2"
                  />
                  <line x1="2" y1="0.3" x2="12" y2="-0.5" transform="rotate(14)" stroke="#78350f" strokeWidth="0.8" />
                  <path
                    d="M0 0 C3 -4.5 10 -5 14 -0.5 C10 2.5 3.5 2.5 0 0 Z"
                    transform="rotate(-24)"
                    fill="url(#goldInner)"
                    stroke="#451a03"
                    strokeWidth="1.2"
                  />
                  <line x1="2" y1="-0.2" x2="11" y2="-0.4" transform="rotate(-24)" stroke="#78350f" strokeWidth="0.8" />
                </g>

                <g
                  style={{
                    opacity: open ? 1 : 0,
                    transform: `translate(${-x}px, ${y}px) scaleX(-1) rotate(${open ? baseDeg : baseDeg + 25}deg) scale(${open ? scale : 0.2})`,
                    transition: `opacity 200ms ease-out ${d}ms, transform 280ms cubic-bezier(0.22, 1, 0.36, 1) ${d}ms`,
                  }}
                >
                  <path
                    d="M0 0 C3.5 -5 11 -5.5 15.5 -1 C11 2.5 4 2.5 0 0 Z"
                    transform="rotate(14)"
                    fill="url(#goldOuter)"
                    stroke="#451a03"
                    strokeWidth="1.2"
                  />
                  <line x1="2" y1="0.3" x2="12" y2="-0.5" transform="rotate(14)" stroke="#78350f" strokeWidth="0.8" />
                  <path
                    d="M0 0 C3 -4.5 10 -5 14 -0.5 C10 2.5 3.5 2.5 0 0 Z"
                    transform="rotate(-24)"
                    fill="url(#goldInner)"
                    stroke="#451a03"
                    strokeWidth="1.2"
                  />
                  <line x1="2" y1="-0.2" x2="11" y2="-0.4" transform="rotate(-24)" stroke="#78350f" strokeWidth="0.8" />
                </g>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
