import { PromptCard } from '../components/FlipCard'
import { Button } from '../components/ui'
import { WordForm } from '../components/WordForm'
import { useOnDone } from '../hooks/useOnDone'
import { celebrate, feedback } from '../lib/feedback'
import { lookOf, other, type GameProps } from './types'

export function SameWord({ card, me, play, players, act }: GameProps<'same-word'>) {
  const { words, log, rally, done } = play
  const last = log.at(-1)
  const tries = me === null ? rally + 1 : log.length

  useOnDone(done, () => { feedback('good'); celebrate() })
  const callItSame = () => act.finish({ kind: 'meld', tries })

  return (
    <>
      <PromptCard game="same-word" compact note={last || rally ? 'Now find a word that links the two' : me === null ? 'Count to three, then both say a word' : 'Both type a word. It shows when both are in.'}>{card.text}</PromptCard>

      {done ? (
        <div className="text-center" aria-live="polite">
          <p className="font-display text-5xl leading-tight wrap-anywhere">{last ? last.a : 'Same word!'}</p>
          <p className="mt-1 text-lg">In sync after {tries} {tries === 1 ? 'try' : 'tries'}.</p>
        </div>
      ) : me === null ? (
        <div className="mx-auto grid w-full max-w-md gap-3">
          <p className="py-4 text-center font-display text-3xl">Try {tries}</p>
          <div className="grid grid-cols-2 gap-3">
            <Button look="quiet" onClick={() => act.update({ rally: rally + 1 })}>Different</Button>
            <Button silent onClick={callItSame}>Same word!</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid min-h-28 place-content-center gap-2 text-center" aria-live="polite">
            {last ? (
              <>
                <p className="flex flex-wrap items-center justify-center gap-2 font-display text-3xl text-ink">
                  <span className="rounded-2xl bg-p1 px-4 py-2 wrap-anywhere">{last.a}</span>
                  <span className="rounded-2xl bg-p2 px-4 py-2 wrap-anywhere">{last.b}</span>
                </p>
                <button type="button" onClick={callItSame} className="min-h-11 font-semibold underline underline-offset-4">Close enough, count it</button>
              </>
            ) : <p className="font-display text-3xl">Any word you like</p>}
          </div>
          {words[me] === null
            ? <WordForm key={log.length} label={`Word ${log.length + 1}`} look={lookOf(me)} send="Send" onSend={(w) => { feedback('tap'); act.word(me, w, log.length, 'meld') }} />
            : <p className="grid min-h-14 place-items-center text-center text-lg font-bold">You said "{words[me]}". Waiting for {players[other(me)]}</p>}
          {words[me] === null && words[other(me)] !== null && <p className="text-center font-semibold">{players[other(me)]} is ready.</p>}
          {log.length > 1 && <p className="mx-auto max-w-md text-center text-haze">Before: {log.slice(0, -1).map((t) => `${t.a} + ${t.b}`).join(', ')}</p>}
        </>
      )}
    </>
  )
}
