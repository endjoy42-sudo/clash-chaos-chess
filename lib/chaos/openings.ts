const OPENINGS: [string, string][] = [
  ['e2→e4 e7→e5 g1→f3 b8→c6 f1→c4', 'Итальянская партия'],
  ['e2→e4 e7→e5 g1→f3 b8→c6 f1→b5', 'Испанская партия'],
  ['e2→e4 e7→e5 g1→f3 g8→f6', 'Русская партия'],
  ['e2→e4 e7→e5 f2→f4', 'Королевский гамбит'],
  ['e2→e4 c7→c5', 'Сицилианская защита'],
  ['e2→e4 e7→e6', 'Французская защита'],
  ['e2→e4 c7→c6', 'Защита Каро-Канн'],
  ['e2→e4 d7→d6', 'Защита Пирца-Уфимцева'],
  ['e2→e4 g8→f6', 'Защита Алехина'],
  ['d2→d4 d7→d5 c2→c4', 'Ферзевый гамбит'],
  ['d2→d4 g8→f6 c2→c4 g7→g6', 'Староиндийская защита'],
  ['d2→d4 g8→f6 c2→c4 e7→e6', 'Защита Нимцовича'],
  ['c2→c4', 'Английское начало'],
  ['g1→f3', 'Дебют Рети'],
  ['e2→e4', 'Дебют королевской пешки'],
  ['d2→d4', 'Дебют ферзевой пешки'],
]

export function detectOpening(logTexts: string[]): string | null {
  const moves = logTexts
    .map((t) => {
      const m = t.match(/([a-h][1-8])\s*(?:→|×)\s*([a-h][1-8])/)
      return m ? `${m[1]}→${m[2]}` : null
    })
    .filter(Boolean)
    .slice(0, 8)
    .join(' ')
  if (!moves) return null
  for (const [seq, name] of OPENINGS) {
    if (moves.startsWith(seq)) return name
  }
  return null
}
