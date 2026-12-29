import { CARDS, GAME_IDS } from '../data/packs'
import { NEEDS_TWO_PHONES } from '../data/places'
import type { Card, Dealt, Side, TableId } from './types'

/*
 * Decks are never stored. A deck is worked out from (code + table + lap),
 * so two phones with the same 4-letter code deal the same cards in the same
 * order without a server. The only thing to remember is a position.
 */

export function hash(text: string) {
  let h = 1779033703 ^ text.length
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return h >>> 0
}

/** Mulberry32: a tiny random generator that repeats for the same seed. */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(items: readonly T[], random: () => number) {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Shuffles every game together, never the same game twice in a row while others have cards. */
function mix(random: () => number, twoPhones: boolean) {
  const piles = GAME_IDS.filter((id) => twoPhones || !NEEDS_TWO_PHONES.includes(id)).map((id) => shuffle(CARDS[id], random))
  const out: Card[] = []
  let last = -1
  for (;;) {
    let open = piles.map((_, i) => i).filter((i) => piles[i].length > 0 && i !== last)
    if (!open.length) open = last >= 0 && piles[last].length ? [last] : []
    if (!open.length) return out
    last = open[Math.floor(random() * open.length)]
    out.push(piles[last].pop()!)
  }
}

const cache = new Map<string, Card[]>()

function buildDeck(code: string, table: TableId, category: string | null, lap: number, twoPhones: boolean) {
  const seed = [code, table, category ?? 'all', lap, twoPhones].join('/')
  let deck = cache.get(seed)
  if (!deck) {
    const random = rng(hash(seed))
    if (table === 'mix') deck = mix(random, twoPhones)
    else {
      const pool = CARDS[table].filter((c) => !category || ('category' in c && c.category === category))
      deck = shuffle(pool, random)
    }
    cache.set(seed, deck)
  }
  return deck
}

/** Remembers progress separately for each table and category. */
export const deckKey = (table: TableId, category: string | null) => `${table}:${category ?? 'all'}`

export function deal(code: string, table: TableId, category: string | null, position: number, twoPhones: boolean): Dealt | null {
  const size = buildDeck(code, table, category, 0, twoPhones).length
  if (!size) return null
  const lap = Math.floor(position / size)
  return {
    card: buildDeck(code, table, category, lap, twoPhones)[position % size],
    key: `${code}/${deckKey(table, category)}/${position}`,
    number: position + 1,
    turn: (position % 2) as Side,
  }
}

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ' // no I or O, they are hard to say over a call
export const randomCode = () =>
  Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('')
