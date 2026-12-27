import type { Card, GameId, TableId } from '../engine/types'
import blindRanking from './blind-ranking.json'
import closer from './closer.json'
import fingerDown from './finger-down.json'
import fiveSecond from './five-second.json'
import hotTakes from './hot-takes.json'
import knowMe from './know-me.json'
import moreLikely from './more-likely.json'
import onBeat from './on-beat.json'
import oneGoes from './one-goes.json'
import sameWord from './same-word.json'
import thisOrThat from './this-or-that.json'
import twoTruths from './two-truths.json'
import wordStarters from './word-starters.json'

const lines = (list: string[]) => list.map((t) => t.trim()).filter(Boolean)

/** Turns the plain JSON files into cards. Edit the JSON, not this file. */
export const CARDS: Record<GameId, Card[]> = {
  closer: Object.entries(closer).map(([category, names]) => ({ game: 'closer', category, names: lines(names) })),
  'on-beat': onBeat.map((items) => ({ game: 'on-beat', items: items as [string, string][] })),
  'same-word': lines(sameWord).map((text) => ({ game: 'same-word', text })),
  'blind-ranking': blindRanking.map(({ topic, items }) => ({ game: 'blind-ranking', topic, items })),
  'finger-down': lines(fingerDown).map((text) => ({ game: 'finger-down', text })),
  'know-me': lines(knowMe).map((text) => ({ game: 'know-me', text })),
  'one-goes': oneGoes.map((options) => ({ game: 'one-goes', options })),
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

/** Games whose cards can be narrowed down with the buttons on top. */
export const CATEGORIES: Partial<Record<TableId, string[]>> = {
  closer: Object.keys(closer),
  'more-likely': Object.keys(moreLikely),
}
