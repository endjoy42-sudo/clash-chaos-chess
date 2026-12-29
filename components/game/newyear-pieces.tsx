'use client'
import type { Color, PieceType } from '@/lib/chaos/types'

export function NewYearPieceSvg({ type, color }: { type: PieceType; color: Color }) {
  const isW = color === 'w'
  const fill = isW ? '#fffaf0' : '#2d3748'
  const shade = isW ? '#e2e8f0' : '#1a202c'
  const stroke = isW ? '#1e293b' : '#090d16'

  const Scarf = ({ y, w = 20 }: { y: number; w?: number }) => (
    <g>
      <rect x={22.5 - w / 2} y={y} width={w} height="4.2" rx="2" fill="#dc2626" stroke={stroke} strokeWidth="1.4" />
      <rect x={22.5 - w / 4} y={y + 0.4} width="2.6" height="3.4" fill="#16a34a" />
      <rect x={22.5 + w / 8} y={y + 0.4} width="2.6" height="3.4" fill="#facc15" />
      <path d={`M${22.5 + w / 4} ${y + 3.5} L${24.5 + w / 4} ${y + 9.5} L${21 + w / 4} ${y + 9} Z`} fill="#dc2626" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round" />
    </g>
  )

  const SantaHat = ({ x = 22.5, y = 11, scale = 1 }: { x?: number; y?: number; scale?: number }) => (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M-7 0 C-6 -8, 2 -11, 9 -5 C11 -3, 12 0, 12 2 L7 1 C6 -2, 3 -3, 0 -1 L-7 0 Z" fill="#dc2626" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="-8" y="-1.5" width="16" height="3.8" rx="1.9" fill="#ffffff" stroke={stroke} strokeWidth="1.4" />
      <circle cx="11.5" cy="1.8" r="2.6" fill="#ffffff" stroke={stroke} strokeWidth="1.3" />
    </g>
  )

  if (type === 'p') {
    return (
      <g>
        <path d="M12 38.5 H33 L31 35 H14 Z" fill={shade} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M15.5 35 C16.5 29, 18.5 25, 19.5 22 H25.5 C26.5 25, 28.5 29, 29.5 35 Z" fill={fill} stroke={stroke} strokeWidth="1.8" />
        <circle cx="22.5" cy="16.5" r="5.8" fill={fill} stroke={stroke} strokeWidth="1.8" />
        <Scarf y={21} w={15} />
        <SantaHat x={22.5} y={11.5} scale={0.95} />
      </g>
    )
  }

  if (type === 'r') {
    return (
      <g>
        <path d="M11 39 H34 L32 35.5 H13 Z" fill={shade} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M15 35.5 L16.5 20 H28.5 L30 35.5 Z" fill={fill} stroke={stroke} strokeWidth="1.8" />
        <path d="M13.5 20 V13.5 H17.5 V16.5 H20.5 V13.5 H24.5 V16.5 H27.5 V13.5 H31.5 V20 Z" fill={fill} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
        <Scarf y={21.5} w={17} />
        <SantaHat x={22.5} y={13} scale={0.95} />
      </g>
    )
  }

  if (type === 'n') {
    return (
      <g>
        <path d="M11.5 39 H33.5 L31.5 35.5 H13.5 Z" fill={shade} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M15.5 35.5 C15 29, 17 24, 15.5 19 C14.5 15.5, 17.5 11.5, 22.5 11.5 C27.5 11.5, 31 15, 31.5 19.5 C31.8 22, 29 23.5, 26.5 23 C25 26, 27.5 30, 29.5 35.5 Z" fill={fill} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="25.5" cy="16.5" r="1.3" fill={stroke} />
        <Scarf y={24.5} w={16} />
        <SantaHat x={22} y={11.5} scale={0.95} />
      </g>
    )
  }

  if (type === 'b') {
    return (
      <g>
        <path d="M11.5 39 H33.5 L31.5 35.5 H13.5 Z" fill={shade} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M15.5 35.5 C16.5 29.5, 18 25.5, 19 22.5 H26 C27 25.5, 28.5 29.5, 29.5 35.5 Z" fill={fill} stroke={stroke} strokeWidth="1.8" />
        <path d="M22.5 9.5 C17 13, 16 18.5, 18.5 22.5 H26.5 C29 18.5, 28 13, 22.5 9.5 Z" fill={fill} stroke={stroke} strokeWidth="1.8" />
        <path d="M22.5 14 V18.5 M20.5 16.2 H24.5" stroke="#eab308" strokeWidth="1.8" strokeLinecap="round" />
        <Scarf y={22} w={16} />
        <SantaHat x={22.5} y={10.5} scale={0.85} />
      </g>
    )
  }

  if (type === 'q') {
    return (
      <g>
        <path d="M11 39 H34 L32 35.5 H13 Z" fill={shade} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M14.5 35.5 C15.8 29, 17.5 24, 18.5 20 H26.5 C27.5 24, 29.2 29, 30.5 35.5 Z" fill={fill} stroke={stroke} strokeWidth="1.8" />
        <path d="M14 14.5 L17.5 20 H27.5 L31 14.5 L26 17.5 L22.5 12.5 L19 17.5 Z" fill="#facc15" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="14" cy="13.5" r="1.5" fill="#ef4444" stroke={stroke} strokeWidth="1" />
        <circle cx="22.5" cy="11.5" r="1.7" fill="#38bdf8" stroke={stroke} strokeWidth="1" />
        <circle cx="31" cy="13.5" r="1.5" fill="#ef4444" stroke={stroke} strokeWidth="1" />
        <Scarf y={20.5} w={17} />
      </g>
    )
  }

  return (
    <g>
      <path d="M11 39 H34 L32 35.5 H13 Z" fill={shade} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14.5 35.5 C15.8 29, 17.5 24, 18.5 19.5 H26.5 C27.5 24, 29.2 29, 30.5 35.5 Z" fill={fill} stroke={stroke} strokeWidth="1.8" />
      <path d="M16 19.5 C15 15, 18 12, 22.5 12 C27 12, 30 15, 29 19.5 Z" fill={fill} stroke={stroke} strokeWidth="1.8" />
      <path d="M22.5 5.5 V11 M20 8 H25" stroke="#facc15" strokeWidth="2.2" strokeLinecap="round" />
      <Scarf y={20} w={17} />
      <SantaHat x={22.5} y={12} scale={0.9} />
    </g>
  )
}

export function NewYearPreviewModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  const backRow: ('r' | 'n' | 'b' | 'q' | 'k')[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']
  return (
    <div onClick={onClose} className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div onClick={(e) => e.stopPropagation()} className="animate-chaos-pop w-full max-w-sm rounded-2xl border-2 border-sky-400 bg-[#0b1628] p-3.5 shadow-2xl">
        <div className="mb-2.5 flex items-center justify-between">
          <strong className="font-display text-sm text-sky-200">❄️ Новогодний набор фигур</strong>
          <button type="button" onClick={onClose} className="rounded-lg bg-slate-800 px-2.5 py-1 font-display text-xs text-slate-300">✕</button>
        </div>
        <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-sky-400/50 bg-cover bg-center shadow-inner" style={{ backgroundImage: 'url(/boards/frozen.png)' }}>
          <div className="absolute inset-[7.4%] grid grid-cols-8 grid-rows-8">
            {Array.from({ length: 64 }, (_, idx) => {
              const r = Math.floor(idx / 8), c = idx % 8
              let piece: { type: PieceType; color: Color } | null = null
              if (r === 0) piece = { type: backRow[c], color: 'b' }
              else if (r === 1) piece = { type: 'p', color: 'b' }
              else if (r === 6) piece = { type: 'p', color: 'w' }
              else if (r === 7) piece = { type: backRow[c], color: 'w' }
              return (
                <div key={idx} className="flex items-center justify-center">
                  {piece && <svg viewBox="0 0 45 45" className="size-[86%] drop-shadow"><NewYearPieceSvg type={piece.type} color={piece.color} /></svg>}
                </div>
              )
            })}
          </div>
        </div>
        <p className="mt-2.5 text-center text-[11px] text-slate-300">Нажми на карточку скина, чтобы применить ко всем партиям</p>
      </div>
    </div>
  )
}
