'use client'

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
        <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-sky-400/50 bg-cover bg-center shadow-inner" style={{ backgroundImage: 'url(/boards/frozen.png?v=11)' }}>
          <div className="absolute inset-[6.4%] grid grid-cols-8 grid-rows-8">
            {Array.from({ length: 64 }, (_, idx) => {
              const r = Math.floor(idx / 8), c = idx % 8
              let src: string | null = null
              if (r === 0) src = `/skins/newyear/b${backRow[c].toUpperCase()}.svg?v=11`
              else if (r === 1) src = '/skins/newyear/bP.svg?v=11'
              else if (r === 6) src = '/skins/newyear/wP.svg?v=11'
              else if (r === 7) src = `/skins/newyear/w${backRow[c].toUpperCase()}.svg?v=11`
              return (
                <div key={idx} className="flex items-center justify-center">
                  {src && <img src={src} alt="" className="size-[92%] object-contain drop-shadow" />}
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
