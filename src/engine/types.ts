export type Side = 0 | 1
export type GameId =
  | 'closer' | 'on-beat' | 'same-word' | 'blind-ranking' | 'finger-down' | 'know-me' | 'one-goes'
  | 'this-or-that' | 'more-likely' | 'five-second' | 'two-truths' | 'hot-takes' | 'word-lightning'
/** What a table is playing: one game, or everything shuffled together. */
export type TableId = GameId | 'mix'

export type Card =
  | { game: 'closer'; category: string; names: string[] }
  | { game: 'on-beat'; items: [picture: string, word: string][] }
  | { game: 'same-word'; text: string }
  | { game: 'blind-ranking'; topic: string; items: string[] }
  | { game: 'finger-down'; text: string }
  | { game: 'know-me'; text: string }
  | { game: 'one-goes'; options: string[] }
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
