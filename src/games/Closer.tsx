import { Dices } from 'lucide-react'
import { useState } from 'react'
import { PromptCard } from '../components/FlipCard'
import { Button } from '../components/ui'
import { useOnDone } from '../hooks/useOnDone'
import { celebrate, feedback } from '../lib/feedback'
import { plain, sameWord } from '../lib/text'
import { lookOf, other, type GameProps } from './types'

const field = 'h-14 w-full min-w-0 rounded-2xl bg-paper px-4 text-lg font-bold text-ink placeholder:font-medium placeholder:text-ink/60'

/** Names from the pack that match what is being typed. Any other name can be typed too. */
function Suggestions({ names, text, skip, onPick }: { names: string[]; text: string; skip: string[]; onPick: (name: string) => void }) {
  const typed = plain(text)
  const found = names.filter((n) => plain(n).includes(typed) && !skip.some((s) => sameWord(s, n)) && !sameWord(n, text))
  return (
    <div className="-mx-4 flex min-h-11 gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
      {found.slice(0, 24).map((n) => (
        <button key={n} type="button" onClick={() => { feedback('tap'); onPick(n) }} className="min-h-11 shrink-0 rounded-xl bg-rail px-3.5 font-bold">{n}</button>
      ))}
    </div>
  )
}

export function Closer({ card, turn: thinker, me, play, players, act }: GameProps<'closer'>) {
  const guesser = other(thinker)
  const { secret, ask, log, done, outcome } = play
  const last = log.at(-1)
  const closest = last ? (last.closer ? last.b : last.a) : ''
  const thinking = me === null || me === thinker
  const guessing = me === null || me === guesser
  const questions = log.length + (ask ? 1 : 0)

  /** Uses the pack's spelling when there is one. */
  const tidy = (text: string) => card.names.find((n) => sameWord(n, text)) ?? text.trim()
  const [mine, setMine] = useState('')
  const [names, setNames] = useState<[string, string] | null>(null)
  const [active, setActive] = useState<0 | 1>(0)
  // The closer name stays, so each question only needs one new name.
  const pair = names ?? [closest, '']
  const setPair = (i: 0 | 1, value: string) => setNames(i ? [pair[0], value] : [value, pair[1]])
  const slot: 0 | 1 = names === null && closest ? 1 : active

  useOnDone(done, () => {
    feedback(outcome === 'found' ? 'good' : 'bad')
    if (outcome === 'found') celebrate()
  })

  const finish = (found: boolean, who: string, count: number, asked = ask) =>
    act.finish({ kind: 'closer', guesser, found, questions: count }, { outcome: found ? 'found' : 'gave-up', secret: who, ask: asked })
  const askNow = () => {
    const question: [string, string] = [tidy(pair[0]), tidy(pair[1])]
    setNames(null)
    if (secret && question.some((n) => sameWord(n, secret))) return finish(true, secret, log.length + 1, question)
    act.update({ ask: question })
  }
  const answer = (closer: 0 | 1) => {
    if (!ask) return
    feedback('tap')
    act.update({ ask: null, log: [...log, { a: ask[0], b: ask[1], closer }] })
  }

  return (
    <>
      <PromptCard game="closer" compact note={`${players[thinker]} thinks of one, ${players[guesser]} guesses`}>{card.category}</PromptCard>

      {done ? (
        <div className="text-center" aria-live="polite">
          <p className="font-display text-4xl leading-tight">{secret || 'Mystery kept'}</p>
          <p className="mt-1 text-lg">{outcome === 'found' ? `${players[guesser]} got it in ${questions} ${questions === 1 ? 'question' : 'questions'}.` : `${players[guesser]} gave up after ${questions}.`}</p>
        </div>
      ) : secret === null ? thinking ? (
        <form className="mx-auto grid w-full max-w-md gap-3" onSubmit={(e) => { e.preventDefault(); feedback('tap'); act.update({ secret: me === null ? '' : tidy(mine) }) }}>
          <p className="text-center text-lg font-bold">{me === null ? `${players[thinker]}, think of one and keep it in your head` : `Pick your secret. ${players[guesser]} can't see it.`}</p>
          {me !== null && (
            <>
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <input id="secret" aria-label="Your secret" placeholder="Type or pick a name" autoComplete="off" maxLength={28} value={mine} onChange={(e) => setMine(e.target.value)} className={field} />
                <Button look="quiet" aria-label="Pick one for me" onClick={() => setMine(card.names[Math.floor(Math.random() * card.names.length)])}><Dices /></Button>
              </div>
              <Suggestions names={card.names} text={mine} skip={[]} onPick={setMine} />
            </>
          )}
          <Button type="submit" silent look={lookOf(thinker)}>{me === null ? "I've got one" : mine.trim() ? 'Lock it in' : 'Keep it in my head'}</Button>
        </form>
      ) : (
        <p className="py-10 text-center text-xl font-bold">{players[thinker]} is choosing a secret</p>
      ) : ask ? thinking ? (
        <div className="mx-auto grid w-full max-w-md gap-3">
          <p className="text-center text-xl font-bold">{secret ? `Who's closer to ${secret}?` : "Who's closer?"}</p>
          <div className="grid grid-cols-2 gap-3">
            {([0, 1] as const).map((i) => (
              <button key={i} type="button" onClick={() => answer(i)} className={`grid min-h-32 min-w-0 place-items-center rounded-3xl p-3 font-display text-2xl leading-tight wrap-anywhere text-ink transition-transform active:scale-95 ${i ? 'bg-p2' : 'bg-p1'}`}>{ask[i]}</button>
            ))}
          </div>
          {!secret && (
            <div className="grid grid-cols-2 gap-3">
              {ask.map((n, i) => <Button key={i} look="quiet" className="!text-base" onClick={() => finish(true, n, questions)}><span className="truncate">It is {n}!</span></Button>)}
            </div>
          )}
        </div>
      ) : (
        <div className="py-6 text-center" aria-live="polite">
          <p className="font-display text-3xl leading-tight">{ask[0]} or {ask[1]}?</p>
          <p className="mt-2 text-lg font-bold">{players[thinker]} is deciding</p>
        </div>
      ) : guessing ? (
        <form className="mx-auto grid w-full max-w-md gap-3" onSubmit={(e) => { e.preventDefault(); if (pair[0].trim() && pair[1].trim()) { feedback('tap'); askNow() } }}>
          <p className="text-center text-lg font-bold">{closest ? `${closest} is closer. Who's next?` : `${me === null ? `${players[guesser]}, say` : 'Give'} two names`}</p>
          <div className="grid grid-cols-2 gap-2">
            {([0, 1] as const).map((i) => (
              <input key={i} id={`name-${i}`} aria-label={i ? 'Second name' : 'First name'} placeholder={i ? 'Or...' : 'Closer to...'} autoComplete="off" maxLength={28} value={pair[i]} onFocus={() => setActive(i)} onChange={(e) => { setActive(i); setPair(i, e.target.value) }} className={field} />
            ))}
          </div>
          <Suggestions
            names={card.names} text={pair[slot]} skip={[pair[slot ? 0 : 1], ...log.flatMap((t) => [t.a, t.b])].filter(Boolean)}
            onPick={(n) => { setPair(slot, n); if (!pair[slot ? 0 : 1].trim()) setActive(slot ? 0 : 1) }}
          />
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <Button type="submit" silent look={lookOf(guesser)} disabled={!pair[0].trim() || !pair[1].trim()}>Who's closer?</Button>
            {log.length > 0 && <Button look="quiet" onClick={() => finish(false, secret, questions)}>Give up</Button>}
          </div>
        </form>
      ) : (
        <p className="py-10 text-center text-xl font-bold">{players[guesser]} is choosing two names</p>
      )}

      {log.length > 0 && (
        <ol aria-label="Earlier questions" className="mx-auto grid w-full max-w-md gap-1.5">
          {log.map((t, i) => ({ t, i })).slice(-4).reverse().map(({ t, i }) => (
            <li key={i} className="flex items-baseline gap-2 rounded-xl bg-rail/60 px-3 py-2">
              <b className="min-w-0 truncate text-lamp">{t.closer ? t.b : t.a}</b>
              <span className="shrink-0">closer than</span>
              <span className="min-w-0 truncate">{t.closer ? t.a : t.b}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
