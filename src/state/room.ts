import { deckKey, randomCode } from '../engine/deck'
import type { Side, TableId } from '../engine/types'

/*
 * The whole room is one plain object, changed only by plain-JSON actions
 * through a pure reducer. That is what makes live sync a drop-in later:
 * send the action to the other phone and run the same reducer there.
 */

export const ROUND_SIZE = 10
type Pair = [number, number]

/** What has happened on the card currently on the table. */
export interface Play {
  /** Each player's choice on this card. null = not yet, -1 = ran out of time. */
  picks: [number | null, number | null]
  /** When the running timer began (epoch ms), so any device can work out what is left. */
  startedAt: number | null
  /** Passes so far (Word Lightning). */
  rally: number
  done: boolean
  outcome: string | null
}

export interface Stats {
  cards: number
  votes: Pair
  sync: { matched: number; total: number }
  five: { nailed: Pair; tried: Pair; streak: Pair; best: Pair; fastest: [number | null, number | null] }
  takes: { agreed: number; split: number }
  lies: { fooled: Pair; caught: Pair }
  words: { bestRally: number; slips: Pair }
}

export interface Settings { rapid: boolean; wordTimer: boolean; sound: boolean }

export interface RoomState {
  version: 1
  ready: boolean
  players: [string, string]
  mode: 'one-phone' | 'two-phones'
  code: string
  screen: 'lobby' | 'table' | 'stats'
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
  | { kind: 'vote'; side: Side }
  | { kind: 'five'; side: Side; nailed: boolean; ms: number }
  | { kind: 'take'; agreed: boolean }
  | { kind: 'lie'; teller: Side; caught: boolean }
  | { kind: 'word'; slipped: Side; rally: number }

export type Action =
  | { type: 'setup'; players: [string, string]; mode: RoomState['mode']; code: string }
  | { type: 'go'; screen: RoomState['screen'] }
  | { type: 'open'; table: TableId }
  | { type: 'category'; category: string | null }
  /** `from` is the position it was tapped on, so a double tap can't skip a card. */
  | { type: 'step'; from: number; by: 1 | -1 }
  | { type: 'play'; play: Partial<Play> }
  /** Finishes the card. Ignored if it is already finished. */
  | { type: 'finish'; play?: Partial<Play>; score: Score }
  | { type: 'continue' }
  | { type: 'setting'; key: keyof Settings; value: boolean }
  | { type: 'reset-stats' }

export const freshPlay = (): Play => ({ picks: [null, null], startedAt: null, rally: 0, done: false, outcome: null })

export const freshStats = (): Stats => ({
  cards: 0,
  votes: [0, 0],
  sync: { matched: 0, total: 0 },
  five: { nailed: [0, 0], tried: [0, 0], streak: [0, 0], best: [0, 0], fastest: [null, null] },
  takes: { agreed: 0, split: 0 },
  lies: { fooled: [0, 0], caught: [0, 0] },
  words: { bestRally: 0, slips: [0, 0] },
})

export const freshRoom = (): RoomState => ({
  version: 1,
  ready: false,
  players: ['Player 1', 'Player 2'],
  mode: 'one-phone',
  code: randomCode(),
  screen: 'lobby',
  table: 'mix',
  category: null,
  positions: {},
  play: freshPlay(),
  roundOver: false,
  settings: { rapid: false, wordTimer: true, sound: true },
  stats: freshStats(),
})

export const positionOf = (s: RoomState) => s.positions[deckKey(s.table, s.category)] ?? 0

const set = <T,>(pair: [T, T], side: Side, value: T): [T, T] => (side === 0 ? [value, pair[1]] : [pair[0], value])
const bump = (pair: Pair, side: Side): Pair => set(pair, side, pair[side] + 1)

function addScore(stats: Stats, score: Score): Stats {
  const s = { ...stats, cards: stats.cards + 1 }
  switch (score.kind) {
    case 'sync':
      return { ...s, sync: { matched: s.sync.matched + (score.matched ? 1 : 0), total: s.sync.total + 1 } }
    case 'vote':
      return { ...s, votes: bump(s.votes, score.side) }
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
  }
}

export function reduce(s: RoomState, a: Action): RoomState {
  switch (a.type) {
    case 'setup': {
      const newDeck = a.code !== s.code
      return {
        ...s,
        ready: true,
        players: a.players,
        mode: a.mode,
        code: a.code,
        positions: newDeck ? {} : s.positions,
        play: newDeck ? freshPlay() : s.play,
      }
    }
    case 'go':
      // Leaving the table clears a half-played card, so no timer runs out unseen.
      return { ...s, screen: a.screen, play: s.play.done ? s.play : freshPlay() }
    case 'open':
      return { ...s, screen: 'table', table: a.table, category: null, play: freshPlay(), roundOver: false }
    case 'category':
      return { ...s, category: a.category, play: freshPlay() }
    case 'step': {
      const at = positionOf(s)
      if (a.from !== at) return s
      return {
        ...s,
        positions: { ...s.positions, [deckKey(s.table, s.category)]: Math.max(0, at + a.by) },
        roundOver: a.by === 1 && s.play.done && s.stats.cards % ROUND_SIZE === 0,
        play: freshPlay(),
      }
    }
    case 'play':
      return s.play.done ? s : { ...s, play: { ...s.play, ...a.play } }
    case 'finish':
      if (s.play.done) return s
      return { ...s, play: { ...s.play, ...a.play, done: true }, stats: addScore(s.stats, a.score) }
    case 'continue':
      return { ...s, roundOver: false }
    case 'setting':
      return {
        ...s,
        settings: { ...s.settings, [a.key]: a.value },
        play: a.key === 'sound' || s.play.done ? s.play : { ...s.play, startedAt: null },
      }
    case 'reset-stats':
      return { ...s, stats: freshStats() }
  }
}
