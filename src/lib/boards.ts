import { rng, hash, shuffle } from '../engine/deck'
import type { Side } from '../engine/types'

/*
 * Boards are never stored either. Each is replayed from its list of moves,
 * so both phones always show the same thing.
 */

const flip = (s: Side): Side => (s === 0 ? 1 : 0)

// ---------- Four in a Row: a move is a column ----------
export const COLS = 7
export const ROWS = 6

export function fourBoard(moves: number[], first: Side) {
  /** cells[row * COLS + col], row 0 at the top */
  const cells: (Side | null)[] = Array(COLS * ROWS).fill(null)
  let turn = first
  let last = -1
  for (const col of moves) {
    for (let row = ROWS - 1; row >= 0; row--) {
      if (cells[row * COLS + col] !== null) continue
      last = row * COLS + col
      cells[last] = turn
      break
    }
    turn = flip(turn)
  }
  return { cells, turn, last, line: fourLine(cells) }
}

function fourLine(cells: (Side | null)[]) {
  for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
    const side = cells[row * COLS + col]
    if (side === null) continue
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const line = [0, 1, 2, 3].map((k) => [row + dr * k, col + dc * k])
      if (line.every(([r, c]) => r < ROWS && c >= 0 && c < COLS && cells[r * COLS + c] === side)) return line.map(([r, c]) => r * COLS + c)
    }
  }
  return null
}

// ---------- Vanishing Tic-Tac-Toe: a move is a cell, and each player keeps three ----------
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]

export function vanishBoard(moves: number[], first: Side) {
  const turn = (moves.length % 2 ? flip(first) : first) as Side
  const mine = (side: Side) => moves.filter((_, i) => (i % 2 === 0) === (side === first)).slice(-3)
  const kept: [number[], number[]] = [mine(0), mine(1)]
  const cells = Array.from({ length: 9 }, (_, i): Side | null => (kept[0].includes(i) ? 0 : kept[1].includes(i) ? 1 : null))
  const line = LINES.find((l) => cells[l[0]] !== null && l.every((c) => cells[c] === cells[l[0]])) ?? null
  /** The mark that disappears when the next player moves. */
  const fading = kept[turn].length === 3 ? kept[turn][0] : null
  return { cells, turn, line, fading }
}

// ---------- Memory: a move is a card turned over ----------
export const PAIRS = 8

export function memoryBoard(moves: number[], first: Side, seed: string) {
  const faces = shuffle(Array.from({ length: PAIRS * 2 }, (_, i) => i >> 1), rng(hash(seed)))
  const owner: (Side | null)[] = Array(faces.length).fill(null)
  let turn = first
  for (let i = 0; i + 1 < moves.length; i += 2) {
    const [a, b] = [moves[i], moves[i + 1]]
    // A pair earns another go.
    if (faces[a] === faces[b]) owner[a] = owner[b] = turn
    else turn = flip(turn)
  }
  const half = moves.length % 2 === 1
  /** The cards lying open: one mid-turn, or the last two that didn't match. */
  const open = half ? moves.slice(-1) : moves.slice(-2)
  const score = ([0, 1] as const).map((s) => owner.filter((o) => o === s).length / 2) as [number, number]
  return { faces, owner, turn, open, half, score, full: owner.every((o) => o !== null) }
}

// ---------- Hidden Cats: each hides some, then they search in turns ----------
export const GARDEN = 5
export const CATS = 3

const steps = (a: number, b: number) =>
  Math.max(Math.abs((a % GARDEN) - (b % GARDEN)), Math.abs(Math.floor(a / GARDEN) - Math.floor(b / GARDEN)))

export function searchGarden(cats: number[], looked: number[]) {
  const found = cats.filter((c) => looked.includes(c))
  /** For every spot searched: 'cat', or how many steps to the nearest cat not found by then. */
  const signs = new Map<number, 'cat' | number>()
  looked.forEach((spot, i) => {
    if (cats.includes(spot)) return signs.set(spot, 'cat')
    const left = cats.filter((c) => !looked.slice(0, i).includes(c))
    signs.set(spot, Math.min(...left.map((c) => steps(c, spot))))
  })
  return { found: found.length, signs }
}

// ---------- Dark Maze: a move is a direction ----------
export const MAZE = 6
export const MAX_BUMPS = 6
export const DIRECTIONS = [[-1, 0], [0, 1], [1, 0], [0, -1]] as const // up, right, down, left

export function makeMaze(seed: string) {
  const random = rng(hash(seed))
  const doors = new Set<string>()
  const seen = new Set([0])
  const path = [0]
  while (path.length) {
    const at = path[path.length - 1]
    const next = neighbors(at).filter((n) => !seen.has(n))
    if (!next.length) { path.pop(); continue }
    const to = next[Math.floor(random() * next.length)]
    doors.add(doorKey(at, to))
    seen.add(to)
    path.push(to)
  }
  const start = [0, MAZE - 1][Math.floor(random() * 2)]
  return { doors, start, exit: MAZE * MAZE - 1 - start }
}

const neighbors = (cell: number) => DIRECTIONS.map((_, d) => stepFrom(cell, d)).filter((c): c is number => c !== null)
export const doorKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`)

function stepFrom(cell: number, direction: number) {
  const row = Math.floor(cell / MAZE) + DIRECTIONS[direction][0]
  const col = (cell % MAZE) + DIRECTIONS[direction][1]
  return row < 0 || col < 0 || row >= MAZE || col >= MAZE ? null : row * MAZE + col
}

export function walkMaze(maze: ReturnType<typeof makeMaze>, moves: number[]) {
  let at = maze.start
  let bumps = 0
  let bumped = false
  const trail = [at]
  for (const direction of moves) {
    const to = stepFrom(at, direction)
    bumped = to === null || !maze.doors.has(doorKey(at, to))
    if (bumped) bumps++
    else trail.push((at = to!))
  }
  return { at, bumps, bumped, trail, out: at === maze.exit }
}
