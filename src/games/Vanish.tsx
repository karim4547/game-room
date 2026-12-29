import { motion } from 'framer-motion'
import { Circle, X } from 'lucide-react'
import { vanishBoard } from '../lib/boards'
import { useDuelEnd } from '../hooks/useGameEnd'
import { feedback } from '../lib/feedback'
import { Scoreboard, Status } from './duel'
import { other, type GameProps } from './types'

export function Vanish({ turn: first, me, play, players, act }: GameProps<'vanish'>) {
  const { moves, done } = play
  const { cells, turn, line, fading } = vanishBoard(moves, first)
  const winner = line ? other(turn) : null
  const mine = !done && (me === null || me === turn)
  useDuelEnd(done, winner, me)

  const mark = (cell: number) => {
    if (!mine || cells[cell] !== null) return
    feedback('tap')
    const next = [...moves, cell]
    if (vanishBoard(next, first).line) act.finish({ kind: 'duel', winner: turn }, { moves: next })
    else act.move(moves.length, cell)
  }

  return (
    <>
      <Scoreboard players={players} turn={done ? winner : turn} />
      <div className="mx-auto grid w-full max-w-88 grid-cols-3 gap-2.5">
        {cells.map((side, i) => {
          const Mark = side ? Circle : X
          return (
            <button key={i} type="button" disabled={!mine || side !== null} aria-label={side === null ? `Square ${i + 1}` : players[side]} onClick={() => mark(i)} className={`grid aspect-square place-items-center rounded-3xl ${line?.includes(i) ? 'bg-lamp' : 'bg-paper'}`}>
              {side !== null && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className={!done && i === fading ? 'opacity-30' : ''}>
                  <Mark className="size-16" strokeWidth={4} color={side ? '#1f8f7b' : '#d94c3d'} aria-hidden />
                </motion.span>
              )}
            </button>
          )
        })}
      </div>
      <Status big={done}>{done && winner !== null ? `${players[winner]} wins` : `${me === null ? `${players[turn]}'s go` : mine ? 'Your go' : `${players[turn]} is thinking`}${fading !== null ? '. The faded mark goes next.' : ''}`}</Status>
    </>
  )
}
