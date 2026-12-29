import type { Card, GameId, Side } from '../engine/types'
import type { InkStep, Play, Rule, Score, Settings, Stats, WordMode } from '../state/room'

/** Everything a game can do to the card on the table. */
export interface CardActions {
  update(play: Partial<Play>): void
  pick(slot: Side, value: number, rule: Rule, restartTimer?: boolean): void
  timeUp(rule: Rule): void
  word(slot: Side, value: string, round: number, mode: WordMode): void
  move(at: number, move: number): void
  line(at: number, text: string): void
  ink(side: Side, step: InkStep): void
  place(sides: Side[], item: number, rank: number): void
  finish(score: Score, play?: Partial<Play>): void
}

/** Every game gets the same props: the card, what has happened on it, and a way to act. */
export interface GameProps<G extends GameId> {
  card: Extract<Card, { game: G }>
  turn: Side
  /** The player holding this phone, or null when one phone plays for both. */
  me: Side | null
  play: Play
  players: [string, string]
  settings: Settings
  stats: Stats
  /** The same on both phones and different for every card. Boards and puzzles are built from it. */
  seed: string
  act: CardActions
}

/** After a live timer ends, how long to wait for a tap that is still on its way. */
export const GRACE = 2000

export const other = (side: Side): Side => (side === 0 ? 1 : 0)
export const lookOf = (side: Side) => (side === 0 ? 'p1' : 'p2') as 'p1' | 'p2'
export const SIDES: Side[] = [0, 1]
