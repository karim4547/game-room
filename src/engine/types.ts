export type Side = 0 | 1
export type GameId =
  | 'closer' | 'on-beat' | 'same-word' | 'blind-ranking' | 'finger-down' | 'know-me' | 'one-goes'
  | 'this-or-that' | 'more-likely' | 'five-second' | 'two-truths' | 'hot-takes' | 'word-lightning'
  | 'four' | 'vanish' | 'memory' | 'reaction' | 'rps' | 'cats'
  | 'safe' | 'maze' | 'dial' | 'draw-guess' | 'draw-same' | 'story' | 'stars'
/** What a table is playing: one game, or everything shuffled together. */
export type TableId = GameId | 'mix'

/** Games that need no prompt: the card is just another round. */
export type RoundGame = 'four' | 'vanish' | 'memory' | 'reaction' | 'rps' | 'cats' | 'safe' | 'maze'

export type Card =
  | { [G in RoundGame]: { game: G } }[RoundGame]
  | { game: 'dial'; low: string; high: string }
  | { game: 'draw-guess'; text: string }
  | { game: 'draw-same'; text: string }
  | { game: 'story'; text: string }
  | { game: 'stars'; category: string; text: string }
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
