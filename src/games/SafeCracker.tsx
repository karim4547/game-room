import { Check, Lock, Unlock } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { SYMBOLS } from '../components/symbols'
import { Button } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { now } from '../lib/clock'
import { useTeamEnd } from '../hooks/useGameEnd'
import { feedback } from '../lib/feedback'
import { clockText } from '../lib/text'
import { makeSafe } from '../lib/safe'
import { Status } from './duel'
import { GRACE, other, type GameProps } from './types'

const LIMIT = 210_000
const MISTAKES = 3
const PAINT: Record<string, string> = { red: '#e0453a', blue: '#4d8df0', yellow: '#f2c230', white: '#fff8ec', green: '#3fae74' }
const LOCKS = ['Wires', 'Symbols', 'Levers']

const Panel = ({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) => (
  <section className={`mx-auto w-full max-w-md rounded-3xl p-4 ${open ? 'bg-rail' : 'bg-paper text-ink'}`}>
    <h2 className="mb-2 flex items-center gap-2 font-display text-xl">{open === undefined ? null : open ? <Unlock size={20} className="text-lamp" aria-hidden /> : <Lock size={20} aria-hidden />}{title}{open && ' open'}</h2>
    {!open && children}
  </section>
)

/** `moves` holds the locks already open, `rally` the mistakes. Only the cracker's phone changes them. */
export function SafeCracker({ turn: cracker, me, play, players, seed, act }: GameProps<'safe'>) {
  const { moves: opened, rally: mistakes, startedAt, done, outcome } = play
  const safe = useMemo(() => makeSafe(seed), [seed])
  const [pressed, setPressed] = useState<number[]>([])
  const [levers, setLevers] = useState([false, false, false, false])
  const cracking = me === cracker
  const won = outcome === 'open'
  useTeamEnd(done, won)

  const lose = () => act.finish({ kind: 'team', won: false }, { outcome: 'late' })
  const left = useCountdown(done ? null : startedAt, LIMIT, () => { if (cracking) lose() })
  useCountdown(done || cracking ? null : startedAt, LIMIT + GRACE, lose)
  if (me === null) return null

  const wrong = () => {
    feedback('bad')
    if (mistakes + 1 >= MISTAKES) act.finish({ kind: 'team', won: false }, { rally: mistakes + 1, outcome: 'alarm' })
    else act.update({ rally: mistakes + 1 })
  }
  const unlock = (lock: number) => {
    const next = [...opened, lock]
    if (next.length === LOCKS.length) return act.finish({ kind: 'team', won: true }, { moves: next, outcome: 'open' })
    feedback('good')
    act.update({ moves: next })
  }
  const press = (symbol: number) => {
    if (symbol !== safe.symbols.answer[pressed.length]) { setPressed([]); return wrong() }
    const next = [...pressed, symbol]
    setPressed(next)
    feedback('tap')
    if (next.length === safe.symbols.answer.length) unlock(1)
  }

  const top = (
    <div className="mx-auto flex w-full max-w-md items-center justify-between font-bold">
      <span className="font-display text-3xl tabular-nums" role="timer">{done ? '' : clockText(left)}</span>
      <span className="flex items-center gap-1.5" aria-label={`${mistakes} of ${MISTAKES} mistakes`}>Mistakes {Array.from({ length: MISTAKES }, (_, i) => <span key={i} className={`size-4 rounded-full ${i < mistakes ? 'bg-alarm' : 'bg-rail'}`} />)}</span>
    </div>
  )

  if (done) return (
    <>
      {top}
      <div className={`mx-auto grid size-44 place-items-center rounded-full ${won ? 'bg-lamp text-ink' : 'bg-rail'}`}>{won ? <Unlock size={72} aria-hidden /> : <Lock size={72} aria-hidden />}</div>
      <Status big>{won ? 'The safe is open!' : outcome === 'late' ? 'Out of time' : 'The alarm went off'}</Status>
      <Status>{opened.length} of {LOCKS.length} locks opened</Status>
    </>
  )
  if (startedAt === null) return (
    <>
      <div className="mx-auto grid size-44 place-items-center rounded-full bg-lamp text-ink"><Lock size={72} aria-hidden /></div>
      <Status big>{cracking ? 'You have the safe' : 'You have the manual'}</Status>
      <Status>{cracking ? `Describe what you see. ${players[other(cracker)]} knows how to open it.` : `Ask ${players[cracker]} what they see, then tell them what to do.`}</Status>
      {cracking ? <Button className="mx-auto w-full max-w-md" onClick={() => act.update({ startedAt: now() })}>Start cracking</Button> : <Status>{players[cracker]} starts when ready</Status>}
    </>
  )

  if (!cracking) return (
    <>
      {top}
      <Panel title="Wires" open={opened.includes(0) || undefined}>
        <p className="mb-1.5 font-semibold">There are five wires. Use the first rule that is true.</p>
        <ol className="grid list-decimal gap-1 pl-5 leading-snug">{safe.wires.manual.map((rule) => <li key={rule}>{rule}</li>)}</ol>
      </Panel>
      <Panel title="Symbols" open={opened.includes(1) || undefined}>
        <p className="mb-2 font-semibold">Find the column that has all four symbols. Press them from top to bottom.</p>
        <div className="grid grid-cols-3 gap-2">
          {safe.symbols.manual.map((column, i) => (
            <div key={i} className="grid justify-items-center gap-2 rounded-2xl bg-ink/10 py-3">{column.map((s) => { const { icon: Icon, name } = SYMBOLS[s]; return <Icon key={s} size={28} aria-label={name} /> })}</div>
          ))}
        </div>
      </Panel>
      <Panel title="Levers" open={opened.includes(2) || undefined}>
        <p className="mb-2 font-semibold">Find the word on the safe. Careful, some sound the same, so ask for the spelling. If the lamp is <b>{safe.levers.flipLamp}</b>, do the opposite.</p>
        <table className="w-full"><tbody>
          {safe.levers.manual.map(({ word, up }) => (
            <tr key={word} className="border-t border-ink/15"><th scope="row" className="py-1.5 text-left">{word}</th>{up.map((u, i) => <td key={i} className={`text-center font-bold ${u ? '' : 'text-[#a8392f]'}`}>{u ? 'up' : 'down'}</td>)}</tr>
          ))}
        </tbody></table>
      </Panel>
    </>
  )

  return (
    <>
      {top}
      <Panel title="Wires" open={opened.includes(0)}>
        <p className="mb-2 font-semibold">Tap a wire to cut it.</p>
        <div className="grid gap-1">
          {safe.wires.colors.map((color, i) => (
            <button key={i} type="button" aria-label={`Cut wire ${i + 1}, ${color}`} onClick={() => (i === safe.wires.answer ? unlock(0) : wrong())} className="flex min-h-11 items-center gap-3">
              <span className="h-4 flex-1 rounded-full border-2 border-ink" style={{ background: PAINT[color] }} /><span className="w-14 text-left font-semibold">{color}</span>
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Symbols" open={opened.includes(1)}>
        <div className="grid grid-cols-4 gap-2">
          {safe.symbols.shown.map((s) => {
            const { icon: Icon, name } = SYMBOLS[s]
            const on = pressed.includes(s)
            return <button key={s} type="button" aria-label={name} disabled={on} onClick={() => press(s)} className={`relative grid aspect-square place-items-center rounded-2xl active:scale-95 ${on ? 'bg-p2' : 'bg-ink text-paper'}`}><Icon size={34} aria-hidden />{on && <Check size={18} className="absolute top-1 right-1" aria-hidden />}</button>
          })}
        </div>
      </Panel>
      <Panel title="Levers" open={opened.includes(2)}>
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-xl bg-ink px-4 py-2 font-display text-2xl text-paper">{safe.levers.word}</span>
          <span className="flex items-center gap-2 font-semibold">{safe.levers.lamp} lamp <span className="size-8 rounded-full border-2 border-ink" style={{ background: PAINT[safe.levers.lamp] }} /></span>
        </div>
        <div className="grid grid-cols-[repeat(4,1fr)_auto] gap-2">
          {levers.map((up, i) => (
            <button key={i} type="button" role="switch" aria-checked={up} aria-label={`Lever ${i + 1}`} onClick={() => { feedback('tap'); setLevers(levers.map((l, j) => (j === i ? !l : l))) }} className="flex h-20 min-w-0 flex-col items-center rounded-xl bg-ink/15 p-1.5">
              <span className={`grid h-9 w-full place-items-center rounded-lg text-sm font-bold ${up ? 'bg-ink text-paper' : 'mt-auto bg-[#a8392f] text-paper'}`}>{up ? 'up' : 'down'}</span>
            </button>
          ))}
          <Button silent className="!px-3" onClick={() => (levers.every((l, i) => l === safe.levers.answer[i]) ? unlock(2) : wrong())}>Pull</Button>
        </div>
      </Panel>
    </>
  )
}
