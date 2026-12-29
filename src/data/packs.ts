import type { Card, GameId, RoundGame, TableId } from '../engine/types'
import blindRanking from './blind-ranking.json'
import closer from './closer.json'
import dials from './dials.json'
import drawSame from './draw-same.json'
import drawWords from './draw-words.json'
import fingerDown from './finger-down.json'
import fiveSecond from './five-second.json'
import hotTakes from './hot-takes.json'
import knowMe from './know-me.json'
import moreLikely from './more-likely.json'
import onBeat from './on-beat.json'
import oneGoes from './one-goes.json'
import sameWord from './same-word.json'
import stars from './stars.json'
import storyStarters from './story-starters.json'
import thisOrThat from './this-or-that.json'
import twoTruths from './two-truths.json'
import wordStarters from './word-starters.json'

const lines = (list: string[]) => list.map((t) => t.trim()).filter(Boolean)

/** Board games and puzzles make their own content, so their deck is a few plain rounds. */
const rounds = (game: RoundGame): Card[] => Array.from({ length: 5 }, () => ({ game }) as Card)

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
  four: rounds('four'),
  vanish: rounds('vanish'),
  memory: rounds('memory'),
  reaction: rounds('reaction'),
  rps: rounds('rps'),
  cats: rounds('cats'),
  safe: rounds('safe'),
  maze: rounds('maze'),
  dial: dials.map(([low, high]) => ({ game: 'dial', low, high })),
  'draw-guess': lines(drawWords).map((text) => ({ game: 'draw-guess', text })),
  'draw-same': lines(drawSame).map((text) => ({ game: 'draw-same', text })),
  story: lines(storyStarters).map((text) => ({ game: 'story', text })),
  stars: Object.entries(stars).flatMap(([category, list]) => lines(list).map((text): Card => ({ game: 'stars', category, text }))),
}

export const GAME_IDS = Object.keys(CARDS) as GameId[]

/** Games whose cards can be narrowed down with the buttons on top. */
export const CATEGORIES: Partial<Record<TableId, string[]>> = {
  closer: Object.keys(closer),
  'more-likely': Object.keys(moreLikely),
  stars: Object.keys(stars),
}
