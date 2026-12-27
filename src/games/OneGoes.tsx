import { FlipCard } from '../components/FlipCard'
import { useOnDone } from '../hooks/useOnDone'
import { celebrate, feedback } from '../lib/feedback'
import { other, SIDES, type GameProps } from './types'

const TILES = ['bg-p1', 'bg-lamp', 'bg-[#9dbcf5]', 'bg-p2']

export function OneGoes({ card, turn, me, play, players, act }: GameProps<'one-goes'>) {
  const { picks, done } = play
  const picker = me ?? (picks[turn] === null ? turn : other(turn))
  const locked = done || picks[picker] !== null
  const same = picks[0] === picks[1]

  useOnDone(done, () => {
    if (!same) return
    feedback('good')
    celebrate()
  })

  const status = done ? (same ? 'Gone. You both agree.' : 'You have a problem')
    : locked && me !== null ? `Locked in. Waiting for ${players[other(me)]}`
      : me === null ? `${players[picker]}, which one goes?` : 'Tap the one you can live without'

  return (
    <>
      <p className="text-center font-display text-3xl">One has to go</p>
      <div className="mx-auto grid max-h-96 min-h-72 w-full max-w-md flex-1 grid-cols-2 grid-rows-2 gap-4">
        {card.options.map((text, i) => {
          const gone = done ? picks.includes(i) : me !== null && picks[me] === i
          return (
            <FlipCard key={i} game="one-goes" delay={i * 0.08} tilt={i % 3 ? 1.5 : -1.5}>
              <button
                type="button" disabled={locked} aria-pressed={gone}
                onClick={() => { feedback('tap'); act.pick(picker, i, { game: 'match' }) }}
                className={`flex size-full flex-col justify-between rounded-3xl p-4 text-left text-ink transition-opacity ${TILES[i]} ${gone ? 'opacity-45' : ''}`}
              >
                <span className={`font-display text-2xl leading-tight wrap-anywhere ${gone ? 'line-through' : ''}`}>{text}</span>
                <span className="flex min-h-8 flex-wrap gap-1">{done && SIDES.filter((s) => picks[s] === i).map((s) => <span key={s} className="max-w-full truncate rounded-lg bg-ink px-2 py-0.5 font-bold text-paper">{players[s]}</span>)}</span>
              </button>
            </FlipCard>
          )
        })}
      </div>
      <p className={`grid min-h-12 place-items-center text-center ${done ? 'font-display text-3xl' : 'text-lg font-bold'}`} aria-live="polite">{status}</p>
    </>
  )
}
