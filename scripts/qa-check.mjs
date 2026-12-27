import fs from 'node:fs'
import path from 'node:path'

const cardsContent = fs.readFileSync(path.resolve('lib/chaos/cards.ts'), 'utf-8')
const effectsContent = fs.readFileSync(path.resolve('lib/chaos/effects.ts'), 'utf-8')
const gameCardContent = fs.readFileSync(path.resolve('components/game/game-card.tsx'), 'utf-8')

const idRegex = /id:\s*'([a-z_]+)'/g
const cardIds = []
let match
while ((match = idRegex.exec(cardsContent)) !== null) {
  cardIds.push(match[1])
}

console.log(`[QA Check] Found ${cardIds.length} cards in lib/chaos/cards.ts`)

let hasError = false
for (const id of cardIds) {
  const inEffects = effectsContent.includes(id)
  const inGameCard = gameCardContent.includes(id)

  if (!inEffects) {
    console.error(`❌ Card "${id}" is missing in lib/chaos/effects.ts`)
    hasError = true
  }
  if (!inGameCard) {
    console.error(`❌ Card "${id}" is missing in components/game/game-card.tsx`)
    hasError = true
  }
}

if (hasError) {
  console.error('\n❌ QA Check failed: Some cards are missing handlers or UI icons/rendering!')
  process.exit(1)
} else {
  console.log('✅ QA Check passed successfully: All cards have handlers and UI components!')
  process.exit(0)
}
