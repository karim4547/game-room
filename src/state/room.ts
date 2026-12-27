import { deckKey, randomCode } from '../engine/deck'
import type { Side, TableId } from '../engine/types'
import { sameWord } from '../lib/text'

/*
 * The whole room is one plain object, changed only by plain-JSON actions
 * through a pure reducer. In a live room both phones run this same reducer.
 * What belongs to one phone only (sound, who you are) is in session.ts.
 */

export const ROUND_SIZE = 10
export const RANKS = 5
export const FINGERS = 5
type Pair = [number, number]

/** What has happened on the card currently on the table. */
export interface Play {
  /**
   * The two choices on this card. null = not yet, -1 = ran out of time.
   * Usually one per player. In Two Truths it is [the guess, the real lie].
   */
  picks: [number | null, number | null]
  /** When the running timer began (epoch ms), so any device can work out what is left. */
  startedAt: number | null
  /** Passes so far (Word Lightning). */
  rally: number
  done: boolean
  outcome: string | null
  /** Typed answers, one per player, hidden until both are in. */
  words: [string | null, string | null]
  /** Earlier tries on this card: word pairs, or which of two names was closer. */
  log: Try[]
  /** Blind Ranking: for each player, the item placed on each rank (null = free). */
  ranks: [Rank, Rank]
  /** Who's Closer?: the locked character. '' means it is only in their head. */
  secret: string | null
  /** Who's Closer?: the two names being compared. */
  ask: [string, string] | null
}

export type Rank = (number | null)[]
export interface Try { a: string; b: string; closer?: 0 | 1 }

export interface Stats {
  cards: number
  votes: Pair
  sync: { matched: number; total: number }
  five: { nailed: Pair; tried: Pair; streak: Pair; best: Pair; fastest: [number | null, number | null] }
  takes: { agreed: number; split: number }
  lies: { fooled: Pair; caught: Pair }
  words: { bestRally: number; slips: Pair }
  closer: { found: Pair; fewest: [number | null, number | null] }
  beat: Pair
  meld: { found: number; fewest: number | null }
  ranking: { same: number; total: number }
  /** Fingers down in the game being played. Starts again after someone runs out. */
  fingers: Pair
  known: { right: Pair; asked: Pair }
}

export interface Settings { rapid: boolean; wordTimer: boolean }

export interface RoomState {
  version: 3
  players: [string, string]
  code: string
  screen: 'lobby' | 'table'
  table: TableId
  category: string | null
  positions: Record<string, number>
  play: Play
  roundOver: boolean
  settings: Settings
  stats: Stats
}

export type Score =
  | { kind: 'sync'; matched: boolean }
  | { kind: 'vote'; sides: Side[] }
  | { kind: 'five'; side: Side; nailed: boolean; ms: number }
  | { kind: 'take'; agreed: boolean }
  | { kind: 'lie'; teller: Side; caught: boolean }
  | { kind: 'word'; slipped: Side; rally: number }
  | { kind: 'closer'; guesser: Side; found: boolean; questions: number }
  | { kind: 'beat'; side: Side; nailed: boolean }
  | { kind: 'meld'; tries: number }
  | { kind: 'ranking'; same: number; total: number }
  | { kind: 'fingers'; sides: Side[] }
  | { kind: 'known'; guesser: Side; right: boolean }

/** How a pair of picks is scored once both are in. */
export type Rule = { game: 'match' } | { game: 'vote' } | { game: 'take' } | { game: 'finger' } | { game: 'lie'; teller: Side }

/*
 * `on` is the card an action was meant for. If the other phone has already
 * moved to the next card, the late action is dropped.
 */
export type Action =
  | { type: 'name'; side: Side; name: string }
  | { type: 'go-lobby' }
  | { type: 'open'; table: TableId }
  | { type: 'category'; category: string | null }
  | { type: 'step'; on: string; by: 1 | -1 }
  | { type: 'play'; on: string; play: Partial<Play> }
  /** One choice. Merged into the pair, so both phones can pick at the same moment. */
  | { type: 'pick'; on: string; slot: Side; value: number; rule: Rule; restartTimer?: boolean }
  /** A typed answer. `round` stops a late word from landing in the next try. */
  | { type: 'word'; on: string; slot: Side; value: string; round: number; untilSame: boolean }
  /** Blind Ranking. `sides`: whose lists it goes on (both when one phone ranks for two). */
  | { type: 'place'; on: string; sides: Side[]; item: number; rank: number }
  /** Fills in whoever never answered. */
  | { type: 'time-up'; on: string; rule: Rule }
  /** Finishes the card. Ignored if it is already finished. */
  | { type: 'finish'; on: string; play?: Partial<Play>; score: Score }
  | { type: 'continue' }
  | { type: 'setting'; key: keyof Settings; value: boolean }
  | { type: 'reset-stats' }

export const freshPlay = (): Play => ({ picks: [null, null], startedAt: null, rally: 0, done: false, outcome: null,
  words: [null, null], log: [], ranks: [Array(RANKS).fill(null), Array(RANKS).fill(null)], secret: null, ask: null,
})

export const freshStats = (): Stats => ({
  cards: 0,
  votes: [0, 0],
  sync: { matched: 0, total: 0 },
  five: { nailed: [0, 0], tried: [0, 0], streak: [0, 0], best: [0, 0], fastest: [null, null] },
  takes: { agreed: 0, split: 0 },
  lies: { fooled: [0, 0], caught: [0, 0] },
  words: { bestRally: 0, slips: [0, 0] },
  closer: { found: [0, 0], fewest: [null, null] },
  beat: [0, 0],
  meld: { found: 0, fewest: null },
  ranking: { same: 0, total: 0 },
  fingers: [0, 0],
  known: { right: [0, 0], asked: [0, 0] },
})

export const freshRoom = (code = randomCode(), players: [string, string] = ['Player 1', 'Player 2']): RoomState => ({
  version: 3,
  players,
  code,
  screen: 'lobby',
  table: 'mix',
  category: null,
  positions: {},
  play: freshPlay(),
  roundOver: false,
  settings: { rapid: false, wordTimer: true },
  stats: freshStats(),
})

export const positionOf = (s: RoomState) => s.positions[deckKey(s.table, s.category)] ?? 0
export const cardKey = (s: RoomState) => `${s.code}/${deckKey(s.table, s.category)}/${positionOf(s)}`

const set = <T,>(pair: [T, T], side: Side, value: T): [T, T] => (side === 0 ? [value, pair[1]] : [pair[0], value])
const bump = (pair: Pair, side: Side): Pair => set(pair, side, pair[side] + 1)

const least = (old: number | null, now: number) => (old === null ? now : Math.min(old, now))

function addScore(stats: Stats, score: Score): Stats {
  const s = { ...stats, cards: stats.cards + 1 }
  switch (score.kind) {
    case 'sync':
      return { ...s, sync: { matched: s.sync.matched + (score.matched ? 1 : 0), total: s.sync.total + 1 } }
    case 'vote':
      return { ...s, votes: score.sides.reduce(bump, s.votes) }
    case 'five': {
      const { side, nailed, ms } = score
      const f = s.five
      const streak = nailed ? f.streak[side] + 1 : 0
      const old = f.fastest[side]
      return {
        ...s,
        five: {
          nailed: nailed ? bump(f.nailed, side) : f.nailed,
          tried: bump(f.tried, side),
          streak: set(f.streak, side, streak),
          best: set(f.best, side, Math.max(f.best[side], streak)),
          fastest: nailed ? set<number | null>(f.fastest, side, old === null ? ms : Math.min(old, ms)) : f.fastest,
        },
      }
    }
    case 'take':
      return { ...s, takes: score.agreed ? { ...s.takes, agreed: s.takes.agreed + 1 } : { ...s.takes, split: s.takes.split + 1 } }
    case 'lie':
      return {
        ...s,
        lies: score.caught
          ? { ...s.lies, caught: bump(s.lies.caught, score.teller === 0 ? 1 : 0) }
          : { ...s.lies, fooled: bump(s.lies.fooled, score.teller) },
      }
    case 'word':
      return { ...s, words: { bestRally: Math.max(s.words.bestRally, score.rally), slips: bump(s.words.slips, score.slipped) } }
    case 'closer': {
      if (!score.found) return s
      const { found, fewest } = s.closer
      return { ...s, closer: { found: bump(found, score.guesser), fewest: set<number | null>(fewest, score.guesser, least(fewest[score.guesser], score.questions)) } }
    }
    case 'beat':
      return score.nailed ? { ...s, beat: bump(s.beat, score.side) } : s
    case 'meld':
      return { ...s, meld: { found: s.meld.found + 1, fewest: least(s.meld.fewest, score.tries) } }
    case 'ranking':
      return { ...s, ranking: { same: s.ranking.same + score.same, total: s.ranking.total + score.total } }
    case 'fingers': {
      const start: Pair = Math.max(...s.fingers) >= FINGERS ? [0, 0] : s.fingers
      return { ...s, fingers: score.sides.reduce(bump, start) }
    }
    case 'known':
      return { ...s, known: { right: score.right ? bump(s.known.right, score.guesser) : s.known.right, asked: bump(s.known.asked, score.guesser) } }
  }
}

function scorePicks([a, b]: [number, number], rule: Rule): Score {
  switch (rule.game) {
    case 'match': return { kind: 'sync', matched: a === b && a >= 0 }
    case 'vote': return { kind: 'vote', sides: [a, b].filter((v): v is Side => v === 0 || v === 1) }
    case 'take': return { kind: 'take', agreed: a === b }
    case 'finger': return { kind: 'fingers', sides: ([0, 1] as Side[]).filter((side) => (side ? b : a) === 1) }
    case 'lie': return { kind: 'lie', teller: rule.teller, caught: a === b }
  }
}

/** Puts new picks on the card, and scores it once there are two. */
function withPicks(s: RoomState, picks: Play['picks'], rule: Rule, startedAt: number | null): RoomState {
  const [a, b] = picks
  const done = a !== null && b !== null
  return {
    ...s,
    play: { ...s.play, picks, startedAt, done },
    stats: done ? addScore(s.stats, scorePicks([a, b], rule)) : s.stats,
  }
}

export function reduce(s: RoomState, a: Action): RoomState {
  if ('on' in a && a.on !== cardKey(s)) return s
  switch (a.type) {
    case 'name':
      return { ...s, players: set(s.players, a.side, a.name) }
    case 'go-lobby':
      // Leaving the table clears a half-played card, so no timer runs out unseen.
      return { ...s, screen: 'lobby', play: s.play.done ? s.play : freshPlay() }
    case 'open':
      return { ...s, screen: 'table', table: a.table, category: null, play: freshPlay(), roundOver: false }
    case 'category':
      return { ...s, category: a.category, play: freshPlay() }
    case 'step':
      return {
        ...s,
        positions: { ...s.positions, [deckKey(s.table, s.category)]: Math.max(0, positionOf(s) + a.by) },
        roundOver: a.by === 1 && s.play.done && s.stats.cards % ROUND_SIZE === 0,
        play: freshPlay(),
      }
    case 'play':
      return s.play.done ? s : { ...s, play: { ...s.play, ...a.play } }
    case 'pick':
      if (s.play.done) return s
      return withPicks(s, set(s.play.picks, a.slot, a.value), a.rule, a.restartTimer ? null : s.play.startedAt)
    case 'word': {
      const { play } = s
      if (play.done || play.log.length !== a.round) return s
      const words = set(play.words, a.slot, a.value)
      const [x, y] = words
      if (!a.untilSame || x === null || y === null) return { ...s, play: { ...play, words } }
      const log = [...play.log, { a: x, b: y }]
      if (!sameWord(x, y)) return { ...s, play: { ...play, words: [null, null], log } }
      return { ...s, play: { ...play, words, log, done: true }, stats: addScore(s.stats, { kind: 'meld', tries: log.length }) }
    }
    case 'place': {
      if (s.play.done) return s
      let ranks = s.play.ranks
      for (const side of a.sides) {
        const mine = ranks[side]
        // Items come in order, each to a free place.
        if (mine[a.rank] !== null || mine.filter((x) => x !== null).length !== a.item) continue
        ranks = set(ranks, side, mine.map((x, i) => (i === a.rank ? a.item : x)))
      }
      const done = ranks.every((list) => list.every((x) => x !== null))
      const same = ranks[0].filter((x, i) => x === ranks[1][i]).length
      // One phone makes one shared list, so there is nothing to compare.
      const total = a.sides.length === 2 ? 0 : RANKS
      return { ...s, play: { ...s.play, ranks, done }, stats: done ? addScore(s.stats, { kind: 'ranking', same: total && same, total }) : s.stats }
    }
    case 'time-up':
      if (s.play.done) return s
      return withPicks(s, [s.play.picks[0] ?? -1, s.play.picks[1] ?? -1], a.rule, s.play.startedAt)
    case 'finish':
      if (s.play.done) return s
      return { ...s, play: { ...s.play, ...a.play, done: true }, stats: addScore(s.stats, a.score) }
    case 'continue':
      return { ...s, roundOver: false }
    case 'setting':
      return {
        ...s,
        settings: { ...s.settings, [a.key]: a.value },
        play: s.play.done ? s.play : { ...s.play, startedAt: null },
      }
    case 'reset-stats':
      return { ...s, stats: freshStats() }
  }
}
