import { PromptCard } from '../components/FlipCard'
import { Button } from '../components/ui'
import { useOnDone } from '../hooks/useOnDone'
import { feedback } from '../lib/feedback'
import { FINGERS } from '../state/room'
import { SIDES, type GameProps } from './types'

/** Fingers still up, as five bars. */
function Fingers({ down, side }: { down: number; side: 0 | 1 }) {
  return (
    <span role="img" aria-label={`${FINGERS - down} fingers left`} className="flex h-9 items-end gap-1">
      {[24, 32, 36, 32, 20].map((height, i) => (
        <span key={i} style={{ height: i < FINGERS - down ? height : 8 }} className={`w-2.5 rounded-full transition-[height] duration-300 ${i < FINGERS - down ? (side ? 'bg-p2' : 'bg-p1') : 'bg-rail'}`} />
      ))}
    </span>
  )
}

export function FingerDown({ card, me, play, players, stats, act }: GameProps<'finger-down'>) {
  const { picks, done } = play
  const over = Math.max(...stats.fingers) >= FINGERS
  // After someone runs out, the next card starts a new hand.
  const down = over && !done ? [0, 0] : stats.fingers
  const out = SIDES.filter((s) => done && down[s] >= FINGERS).map((s) => players[s])

  useOnDone(done, () => feedback(picks.includes(1) ? 'bad' : 'good'))

  return (
    <>
      <PromptCard game="finger-down" note="Be honest">{`Put a finger down if ${card.text}`}</PromptCard>
      <p className="min-h-8 text-center font-display text-2xl leading-tight" aria-live="polite">
        {!done ? '' : out.length ? `${out.join(' and ')} ${out.length > 1 ? 'are' : 'is'} out of fingers!` : picks[0] && picks[1] ? 'Both of you' : !picks[0] && !picks[1] ? 'Two innocent people' : `Only ${players[picks[0] ? 0 : 1]}`}
      </p>
      <div className="mx-auto grid w-full max-w-md gap-3">
        {SIDES.map((side) => {
          const theirs = me !== null && side !== me
          const pick = picks[side]
          return (
            <div key={side} role="group" aria-label={players[side]} className="grid min-h-13 grid-cols-[1fr_auto] items-center gap-3">
              <div className="min-w-0"><p className={`truncate text-lg leading-tight font-bold ${side ? 'text-p2' : 'text-p1'}`}>{players[side]}</p><Fingers down={down[side]} side={side} /></div>
              {done ? <span className="text-lg font-bold">{pick ? 'Finger down' : 'Not me'}</span>
                : theirs ? <span className="font-semibold">{pick === null ? 'Still thinking' : 'Answered'}</span> : (
                  <div className="flex gap-2">
                    {([[1, 'Guilty'], [0, 'Not me']] as const).map(([value, label]) => (
                      <Button key={label} aria-pressed={pick === value} look={pick === value ? (side ? 'p2' : 'p1') : 'quiet'} onClick={() => act.pick(side, value, { game: 'finger' })}>{label}</Button>
                    ))}
                  </div>
                )}
            </div>
          )
        })}
      </div>
    </>
  )
}
