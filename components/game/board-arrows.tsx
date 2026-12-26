'use client'
import { fileOf, rankOf } from '@/lib/chaos/board'

export interface BoardArrow {
  from: number
  to: number
  color: string
}

function sqCenter(sq: number, flipped: boolean): { x: number; y: number } {
  const f = fileOf(sq)
  const r = rankOf(sq)
  const col = flipped ? 7 - f : f
  const row = flipped ? r : 7 - r
  return { x: col * 100 + 50, y: row * 100 + 50 }
}

function ArrowShape({ from, to, color, flipped, ghost = false }: { from: number; to: number; color: string; flipped: boolean; ghost?: boolean }) {
  if (from === to) return null
  const a = sqCenter(from, flipped)
  const b = sqCenter(to, flipped)

  const df = Math.abs(fileOf(to) - fileOf(from))
  const dr = Math.abs(rankOf(to) - rankOf(from))
  const isKnight = (df === 1 && dr === 2) || (df === 2 && dr === 1)

  const headLen = 34
  const headWidth = 42
  const shaftWidth = 17
  const startOffset = 22

  let elbow: { x: number; y: number } | null = null
  if (isKnight) {
    elbow = dr === 2 ? { x: a.x, y: b.y } : { x: b.x, y: a.y }
  }

  const segStart = elbow ?? a
  const dx = b.x - segStart.x
  const dy = b.y - segStart.y
  const len = Math.hypot(dx, dy)
  if (len < 1) return null
  const ux = dx / len
  const uy = dy / len
  const px = -uy
  const py = ux

  const tip = { x: b.x - ux * 6, y: b.y - uy * 6 }
  const neck = { x: tip.x - ux * headLen, y: tip.y - uy * headLen }

  if (!elbow) {
    const tail = { x: a.x + ux * startOffset, y: a.y + uy * startOffset }
    const pts = [
      `${tail.x + px * (shaftWidth / 2)},${tail.y + py * (shaftWidth / 2)}`,
      `${neck.x + px * (shaftWidth / 2)},${neck.y + py * (shaftWidth / 2)}`,
      `${neck.x + px * (headWidth / 2)},${neck.y + py * (headWidth / 2)}`,
      `${tip.x},${tip.y}`,
      `${neck.x - px * (headWidth / 2)},${neck.y - py * (headWidth / 2)}`,
      `${neck.x - px * (shaftWidth / 2)},${neck.y - py * (shaftWidth / 2)}`,
      `${tail.x - px * (shaftWidth / 2)},${tail.y - py * (shaftWidth / 2)}`,
    ].join(' ')
    return <polygon points={pts} fill={color} opacity={ghost ? 0.55 : 0.84} />
  }

  const dx1 = elbow.x - a.x
  const dy1 = elbow.y - a.y
  const len1 = Math.hypot(dx1, dy1)
  const ux1 = dx1 / len1
  const uy1 = dy1 / len1
  const tail = { x: a.x + ux1 * startOffset, y: a.y + uy1 * startOffset }

  const headPts = [
    `${neck.x + px * (headWidth / 2)},${neck.y + py * (headWidth / 2)}`,
    `${tip.x},${tip.y}`,
    `${neck.x - px * (headWidth / 2)},${neck.y - py * (headWidth / 2)}`,
  ].join(' ')

  return (
    <g opacity={ghost ? 0.55 : 0.84}>
      <polyline
        points={`${tail.x},${tail.y} ${elbow.x},${elbow.y} ${neck.x},${neck.y}`}
        fill="none"
        stroke={color}
        strokeWidth={shaftWidth}
        strokeLinejoin="round"
        strokeLinecap="butt"
      />
      <polygon points={headPts} fill={color} />
    </g>
  )
}

export function BoardArrowsOverlay({
  arrows,
  highlights,
  draft,
  flipped,
}: {
  arrows: BoardArrow[]
  highlights: Map<number, string>
  draft: BoardArrow | null
  flipped: boolean
}) {
  if (arrows.length === 0 && highlights.size === 0 && !draft) return null

  return (
    <svg viewBox="0 0 800 800" className="pointer-events-none absolute inset-0 z-30 size-full">
      {Array.from(highlights.entries()).map(([sq, color]) => {
        const c = sqCenter(sq, flipped)
        return <rect key={`hl-${sq}`} x={c.x - 50} y={c.y - 50} width={100} height={100} fill={color} opacity={0.45} />
      })}
      {arrows.map((ar) => (
        <ArrowShape key={`${ar.from}-${ar.to}`} from={ar.from} to={ar.to} color={ar.color} flipped={flipped} />
      ))}
      {draft && draft.from !== draft.to && (
        <ArrowShape from={draft.from} to={draft.to} color={draft.color} flipped={flipped} ghost />
      )}
    </svg>
  )
}
