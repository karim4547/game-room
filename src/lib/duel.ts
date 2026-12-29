export type DuelGame = 'rps' | 'reaction'

export const HANDS = ['rock', 'paper', 'scissors'] as const
export const WINS_NEEDED = 3

/** Tapped too early, or not at all. */
export const FALSE_START = 'x'

/** Who takes one round: 0, 1, or null for a tie. */
export function roundWinner(game: DuelGame, a: string, b: string): 0 | 1 | null {
  if (game === 'rps') {
    const gap = (HANDS.indexOf(a as 'rock') - HANDS.indexOf(b as 'rock') + 3) % 3
    return gap === 0 ? null : gap === 1 ? 0 : 1
  }
  const x = a === FALSE_START ? Infinity : Number(a)
  const y = b === FALSE_START ? Infinity : Number(b)
  return x === y ? null : x < y ? 0 : 1
}

export function countWins(game: DuelGame, log: { a: string; b: string }[]): [number, number] {
  const wins: [number, number] = [0, 0]
  for (const { a, b } of log) {
    const winner = roundWinner(game, a, b)
    if (winner !== null) wins[winner]++
  }
  return wins
}
