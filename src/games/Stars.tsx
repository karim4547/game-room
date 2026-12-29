import { PromptCard } from '../components/FlipCard'
import { Button } from '../components/ui'
import { WordForm } from '../components/WordForm'
import { useOnDone } from '../hooks/useOnDone'
import { feedback } from '../lib/feedback'
import { Status } from './duel'
import { lookOf, other, SIDES, type GameProps } from './types'

export function Stars({ card, turn, me, play, players, act }: GameProps<'stars'>) {
  const { words, done } = play
  useOnDone(done, () => feedback('good'))
  const written = words[0] !== null && words[1] !== null

  return (
    <>
      <PromptCard game="stars" note={me === null || !written ? `${players[turn]} goes first` : undefined}>{card.text}</PromptCard>
      {written ? (
        <div className="mx-auto grid w-full max-w-md gap-3">
          {SIDES.map((s) => <div key={s} className={`rounded-3xl p-4 text-ink ${s ? 'bg-p2' : 'bg-p1'}`}><p className="font-semibold">{players[s]}</p><p className="font-display text-xl leading-tight wrap-anywhere">{words[s]}</p></div>)}
        </div>
      ) : done ? <Status>Nice. Another one?</Status> : (
        <>
          {me !== null && (words[me] === null
            ? <WordForm long label="Write your answer" look={lookOf(me)} send="Send" onSend={(w) => { feedback('tap'); act.word(me, w, 0, 'both') }} />
            : <Status>Yours is in. Waiting for {players[other(me)]}</Status>)}
          <Button look="quiet" className="mx-auto w-full max-w-md" onClick={() => act.finish({ kind: 'shared' })}>{me === null ? "We've both answered" : 'We talked about it instead'}</Button>
        </>
      )}
    </>
  )
}
