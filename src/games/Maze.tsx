import { ArrowBigDown, ArrowBigLeft, ArrowBigRight, ArrowBigUp, Flag } from 'lucide-react'
import { useEffect, useEffectEvent, useMemo } from 'react'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { doorKey, makeMaze, MAX_BUMPS, MAZE, walkMaze } from '../lib/boards'
import { now } from '../lib/clock'
import { useTeamEnd } from '../hooks/useGameEnd'
import { feedback } from '../lib/feedback'
import { clockText } from '../lib/text'
import { Status } from './duel'
import { GRACE, other, type GameProps } from './types'

const LIMIT = 120_000
const ARROWS = [ArrowBigUp, ArrowBigRight, ArrowBigDown, ArrowBigLeft]
const WAYS = ['Up', 'Right', 'Down', 'Left']
const SPOTS = ['col-start-2 row-start-1', 'col-start-3 row-start-2', 'col-start-2 row-start-2', 'col-start-1 row-start-2']

export function Maze({ turn: walker, me, play, players, seed, act }: GameProps<'maze'>) {
  const { moves, startedAt, done, outcome } = play
  const maze = useMemo(() => makeMaze(seed), [seed])
  const { at, bumps, bumped, trail } = walkMaze(maze, moves)
  const walking = me === walker
  const won = outcome === 'out'
  useTeamEnd(done, won)

  const lose = () => act.finish({ kind: 'team', won: false }, { outcome: 'late' })
  const left = useCountdown(done ? null : startedAt, LIMIT, () => { if (walking) lose() })
  useCountdown(done || walking ? null : startedAt, LIMIT + GRACE, lose)

  const step = (direction: number) => {
    if (!walking || done || startedAt === null) return
    const next = [...moves, direction]
    const after = walkMaze(maze, next)
    feedback(after.bumped ? 'bad' : 'tap')
    if (after.out) act.finish({ kind: 'team', won: true }, { moves: next, outcome: 'out' })
    else if (after.bumps >= MAX_BUMPS) act.finish({ kind: 'team', won: false }, { moves: next, outcome: 'lost' })
    else act.move(moves.length, direction)
  }
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const direction = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key)
    if (direction < 0 || !walking) return
    e.preventDefault()
    step(direction)
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [])

  if (me === null) return null
  const showWalls = !walking || done
  const wall = (a: number, b: number, inside: boolean) => (showWalls && inside && !maze.doors.has(doorKey(a, b)) ? '4px solid #fff0d9' : '4px solid transparent')

  return (
    <>
      <div className="mx-auto flex w-full max-w-88 items-center justify-between font-bold">
        <span className="font-display text-2xl tabular-nums" role="timer">{done ? '' : clockText(left)}</span>
        <span aria-label={`${bumps} of ${MAX_BUMPS} bumps`} className="flex gap-1.5">{Array.from({ length: MAX_BUMPS }, (_, i) => <span key={i} className={`size-3.5 rounded-full ${i < bumps ? 'bg-alarm' : 'bg-rail'}`} />)}</span>
      </div>
      <div className={`mx-auto grid w-full max-w-88 grid-cols-6 overflow-hidden rounded-2xl border-4 bg-night ${walking && bumped && !done ? 'border-alarm' : 'border-paper'}`}>
        {Array.from({ length: MAZE * MAZE }, (_, i) => {
          const here = i === at
          const visited = trail.includes(i)
          return (
            <span key={i} className="grid aspect-square place-items-center" style={{ borderRight: wall(i, i + 1, i % MAZE < MAZE - 1), borderBottom: wall(i, i + MAZE, i < MAZE * (MAZE - 1)) }}>
              {here ? <span className={`size-7 rounded-full ${walker ? 'bg-p2' : 'bg-p1'}`} />
                : i === maze.exit ? <Flag className="text-lamp" aria-label="Exit" />
                  : <span className={`rounded-full ${visited ? `size-2.5 opacity-60 ${walker ? 'bg-p2' : 'bg-p1'}` : 'size-1.5 bg-haze/40'}`} />}
            </span>
          )
        })}
      </div>
      {done ? <Status big>{won ? 'You made it out!' : outcome === 'late' ? 'Out of time' : 'Too many bumps'}</Status>
        : startedAt === null ? (
          <>
            <Status>{walking ? `You can't see the walls. ${players[other(walker)]} can.` : `Guide ${players[walker]} to the flag. They can't see the walls.`}</Status>
            {walking ? <Button className="mx-auto w-full max-w-88" onClick={() => act.update({ startedAt: now() })}>Lights off, start</Button> : <Status>{players[walker]} starts when ready</Status>}
          </>
        ) : walking ? (
          <div className="mx-auto grid w-full max-w-72 grid-cols-3 gap-2">
            {ARROWS.map((Arrow, d) => <button key={d} type="button" aria-label={WAYS[d]} onClick={() => step(d)} className={`grid min-h-16 place-items-center rounded-2xl text-ink active:scale-95 ${walker ? 'bg-p2' : 'bg-p1'} ${SPOTS[d]}`}><Arrow size={32} aria-hidden /></button>)}
          </div>
        ) : <Status>You have the map. Tell {players[walker]} where to go.</Status>}
    </>
  )
}
