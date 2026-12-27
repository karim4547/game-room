import type { Card, GameId, Side } from '../engine/types'
import type { Action, Play, Settings, Stats } from '../state/room'

/** Every game gets the same props: the card, what has happened on it, and a way to act. */
export interface GameProps<G extends GameId> {
  card: Extract<Card, { game: G }>
  turn: Side
  play: Play
  players: [string, string]
  settings: Settings
  stats: Stats
  send: (action: Action) => void
}

export const other = (side: Side): Side => (side === 0 ? 1 : 0)
export const lookOf = (side: Side) => (side === 0 ? 'p1' : 'p2') as 'p1' | 'p2'
export const SIDES: Side[] = [0, 1]
