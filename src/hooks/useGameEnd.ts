import type { Side } from '../engine/types'
import { celebrate, feedback } from '../lib/feedback'
import { useOnDone } from './useOnDone'

/** Confetti for the winner's phone, a low buzz for the loser's. On one phone, always confetti. */
export function useDuelEnd(done: boolean, winner: Side | null, me: Side | null) {
  useOnDone(done, () => {
    const lost = winner === null || (me !== null && winner !== me)
    feedback(lost ? 'bad' : 'good')
    if (!lost) celebrate()
  })
}

/** For games you win or lose together. */
export function useTeamEnd(done: boolean, won: boolean) {
  useOnDone(done, () => {
    feedback(won ? 'good' : 'bad')
    if (won) celebrate('big')
  })
}
