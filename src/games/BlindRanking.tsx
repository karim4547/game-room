import { FlipCard } from '../components/FlipCard'
import { useOnDone } from '../hooks/useOnDone'
import { celebrate, feedback } from '../lib/feedback'
import { other, SIDES, type GameProps } from './types'

export function BlindRanking({ card, me, play, players, act }: GameProps<'blind-ranking'>) {
  const { ranks, done } = play
  const mine = ranks[me ?? 0]
  const next = mine.filter((x) => x !== null).length
  const finished = next === mine.length
  const same = ranks[0].filter((x, i) => x === ranks[1][i]).length
  const compare = done && me !== null

  useOnDone(done, () => {
    feedback('good')
    if (me === null || same >= 3) celebrate()
  })

  const title = compare ? `${same} of ${mine.length} in the same place` : finished ? me === null ? 'Locked. No regrets?' : `Waiting for ${players[other(me)]}` : null

  return (
    <>
      <p className="text-center text-xl font-bold">{card.topic}, best to worst</p>
      {title ? (
        <p className="grid min-h-28 place-items-center text-center font-display text-3xl leading-tight" aria-live="polite">{title}</p>
      ) : (
        <FlipCard key={next} game="blind-ranking" tilt={-1} className="mx-auto h-32 w-full max-w-xs">
          <div className="grid size-full place-content-center rounded-3xl bg-paper p-4 text-center text-ink">
            <p className="font-display text-3xl leading-tight text-balance">{card.items[next]}</p>
            <p className="mt-1 font-semibold">{next + 1} of {mine.length}</p>
          </div>
        </FlipCard>
      )}
      {compare && (
        <div className="mx-auto -mb-2 grid w-full max-w-md grid-cols-[2.25rem_1fr_1fr] gap-2 text-center font-bold">
          <span />
          {SIDES.map((s) => <span key={s} className={`truncate ${s ? 'text-p2' : 'text-p1'}`}>{players[s]}</span>)}
        </div>
      )}
      <ol className="mx-auto grid w-full max-w-md gap-2">
        {mine.map((item, rank) => (
          <li key={rank}>
            {compare ? (
              <div className="grid min-h-13 grid-cols-[2.25rem_1fr_1fr] items-stretch gap-2">
                <span className="self-center text-center font-display text-2xl">{rank + 1}</span>
                {SIDES.map((s) => (
                  <span key={s} className={`grid min-w-0 place-items-center rounded-2xl px-2 py-1 text-center leading-tight font-bold wrap-anywhere ${ranks[0][rank] === ranks[1][rank] ? 'bg-lamp text-ink' : 'bg-rail'}`}>{card.items[ranks[s][rank]!]}</span>
                ))}
              </div>
            ) : (
              <button
                type="button" disabled={item !== null || finished} aria-label={item === null ? `Put ${card.items[next]} at number ${rank + 1}` : undefined}
                onClick={() => { feedback('tap'); act.place(me === null ? SIDES : [me], next, rank) }}
                className={`flex min-h-13 w-full items-center gap-4 rounded-2xl px-4 text-left text-lg font-bold transition-transform active:scale-[.98] ${item === null ? 'bg-rail' : 'bg-paper text-ink'}`}
              >
                <span className="w-5 text-center font-display text-2xl">{rank + 1}</span>
                {item === null ? <span className="font-semibold text-haze">Put it here</span> : card.items[item]}
              </button>
            )}
          </li>
        ))}
      </ol>
    </>
  )
}
