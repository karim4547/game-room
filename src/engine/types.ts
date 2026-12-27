export type Side = 0 | 1
export type GameId = 'this-or-that' | 'more-likely' | 'five-second' | 'two-truths' | 'hot-takes' | 'word-lightning'
/** What a table is playing: one game, or everything shuffled together. */
export type TableId = GameId | 'mix'

export type Card =
  | { game: 'this-or-that'; a: string; b: string }
  | { game: 'more-likely'; category: string; text: string }
  | { game: 'five-second'; text: string }
  | { game: 'two-truths'; text: string }
  | { game: 'hot-takes'; text: string }
  | { game: 'word-lightning'; text: string }

/** A card as dealt: the prompt plus where it sits in the deck. */
export interface Dealt {
  card: Card
  key: string
  number: number
  /** Whose go it is. Follows the card number, so both phones agree. */
  turn: Side
}
