import type { Card, GameId } from '../engine/types'
import fiveSecond from './five-second.json'
import hotTakes from './hot-takes.json'
import moreLikely from './more-likely.json'
import thisOrThat from './this-or-that.json'
import twoTruths from './two-truths.json'
import wordStarters from './word-starters.json'

const lines = (list: string[]) => list.map((t) => t.trim()).filter(Boolean)

/** Turns the plain JSON files into cards. Edit the JSON, not this file. */
export const CARDS: Record<GameId, Card[]> = {
  'this-or-that': thisOrThat.map(({ a, b }) => ({ game: 'this-or-that', a, b })),
  'more-likely': Object.entries(moreLikely).flatMap(([category, list]) =>
    lines(list).map((text): Card => ({ game: 'more-likely', category, text })),
  ),
  'five-second': lines(fiveSecond).map((text) => ({ game: 'five-second', text })),
  'two-truths': lines(twoTruths).map((text) => ({ game: 'two-truths', text })),
  'hot-takes': lines(hotTakes).map((text) => ({ game: 'hot-takes', text })),
  'word-lightning': lines(wordStarters).map((text) => ({ game: 'word-lightning', text })),
}

export const GAME_IDS = Object.keys(CARDS) as GameId[]
export const MORE_LIKELY_CATEGORIES = Object.keys(moreLikely)
