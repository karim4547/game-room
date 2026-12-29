import { motion } from 'framer-motion'
import { COLS, fourBoard, ROWS } from '../lib/boards'
import { useDuelEnd } from '../hooks/useGameEnd'
import { feedback } from '../lib/feedback'
import { Scoreboard, Status } from './duel'
import { other, type GameProps } from './types'

export function Four({ turn: first, me, play, players, act }: GameProps<'four'>) {
  const { moves, done } = play
  const { cells, turn, last, line } = fourBoard(moves, first)
  const winner = line ? other(turn) : null
  const mine = !done && (me === null || me === turn)
  useDuelEnd(done, winner, me)

  const drop = (col: number) => {
    if (!mine || cells[col] !== null) return
    feedback('tap')
    const next = [...moves, col]
    const after = fourBoard(next, first)
    if (after.line) act.finish({ kind: 'duel', winner: turn }, { moves: next })
    else if (next.length === COLS * ROWS) act.finish({ kind: 'duel', winner: null }, { moves: next })
    else act.move(moves.length, col)
  }

  return (
    <>
      <Scoreboard players={players} turn={done ? winner : turn} />
      <div className="mx-auto grid w-full max-w-md grid-cols-7 gap-1.5 rounded-3xl bg-[#1d3f6e] p-2.5">
        {Array.from({ length: COLS }, (_, col) => (
          <button key={col} type="button" disabled={!mine || cells[col] !== null} aria-label={`Drop in column ${col + 1}`} onClick={() => drop(col)} className="grid min-w-0 gap-1.5 rounded-xl active:bg-white/15">
            {Array.from({ length: ROWS }, (_, row) => {
              const i = row * COLS + col
              const side = cells[i]
              return (
                <span key={row} className="relative block aspect-square rounded-full bg-night">
                  {side !== null && (
                    <motion.span
                      initial={i === last ? { y: `${-(row + 1) * 112}%` } : false} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                      className={`absolute inset-0 rounded-full ${side ? 'bg-p2' : 'bg-p1'} ${line?.includes(i) ? 'ring-4 ring-paper' : line ? 'opacity-50' : ''}`}
                    />
                  )}
                </span>
              )
            })}
          </button>
        ))}
      </div>
      <Status big={done}>{done ? (winner === null ? "It's a draw" : `${players[winner]} wins`) : me === null ? `${players[turn]}'s go` : mine ? 'Your go. Tap a column.' : `${players[turn]} is thinking`}</Status>
    </>
  )
}
