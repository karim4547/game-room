import { hash, rng, shuffle } from '../engine/deck'

/*
 * One safe, three locks. The cracker sees the locks and the guide sees the manual.
 * Both phones build the same safe from the card's seed.
 */

export const WIRES = ['red', 'blue', 'yellow', 'white', 'green'] as const
type Wire = (typeof WIRES)[number]
export const LAMPS = ['red', 'blue', 'green', 'white'] as const
const WORDS = ['WAIT', 'WEIGHT', 'RIGHT', 'WRITE', 'THEIR', 'THERE', 'KNOW', 'NO']
export const SYMBOL_COUNT = 14
const PLACES = ['first', 'second', 'third', 'fourth', 'last']

export interface Safe {
  wires: { colors: Wire[]; answer: number; manual: string[] }
  /** Indexes into the symbol icons. */
  symbols: { shown: number[]; answer: number[]; manual: number[][] }
  levers: { word: string; lamp: (typeof LAMPS)[number]; answer: boolean[]; manual: { word: string; up: boolean[] }[]; flipLamp: (typeof LAMPS)[number] }
}

export function makeSafe(seed: string): Safe {
  const random = rng(hash(seed))
  const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)]

  // Wires: the first rule that is true decides.
  const colors = Array.from({ length: 5 }, () => pick(WIRES))
  const count = (c: Wire) => colors.filter((x) => x === c).length
  const [a, b, c, d] = shuffle([...WIRES], random)
  const checks: [string, boolean][] = shuffle<[string, boolean]>([
    [`there is no ${a} wire`, count(a) === 0],
    [`there are two or more ${b} wires`, count(b) >= 2],
    [`the last wire is ${c}`, colors[4] === c],
    [`there is exactly one ${d} wire`, count(d) === 1],
    ['the first and last wires match', colors[0] === colors[4]],
  ], random).slice(0, 4)
  const [otherwise, ...cuts] = shuffle([0, 1, 2, 3, 4], random)
  const hit = checks.findIndex(([, yes]) => yes)
  const wires = {
    colors,
    answer: hit < 0 ? otherwise : cuts[hit],
    manual: [...checks.map(([text], i) => `If ${text}, cut the ${PLACES[cuts[i]]} wire.`), `If none of these is true, cut the ${PLACES[otherwise]} wire.`],
  }

  // Symbols: only one column holds all four.
  const all = Array.from({ length: SYMBOL_COUNT }, (_, i) => i)
  let columns: number[][], column: number[], shown: number[]
  do {
    columns = [0, 1, 2].map(() => shuffle(all, random).slice(0, 6))
    column = pick(columns)
    shown = shuffle(column, random).slice(0, 4)
  } while (columns.filter((col) => shown.every((s) => col.includes(s))).length > 1)
  const symbols = { shown, answer: column.filter((s) => shown.includes(s)), manual: columns }

  // Levers: a word sets them, and one lamp color turns them all around.
  const manual = shuffle(WORDS, random).map((word) => ({ word, up: Array.from({ length: 4 }, () => random() < 0.5) }))
  const entry = pick(manual)
  const lamp = pick(LAMPS)
  const flipLamp = random() < 0.5 ? lamp : pick(LAMPS)
  const levers = { word: entry.word, lamp, flipLamp, manual, answer: entry.up.map((up) => (lamp === flipLamp ? !up : up)) }

  return { wires, symbols, levers }
}
