import { X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react'
import type { Side } from '../engine/types'
import { store } from '../state/store'
import { useRoom } from '../state/useRoom'
import { RoomPanel } from './RoomPanel'
import { Button, IconButton } from './ui'

function NameInput({ side, label, ...rest }: InputHTMLAttributes<HTMLInputElement> & { side: Side; label: string }) {
  return (
    <label className="grid min-w-0 gap-1.5 font-semibold">
      {label}
      <input {...rest} maxLength={12} autoComplete="off" className={`h-13 w-full min-w-0 rounded-2xl px-4 text-lg font-bold text-ink placeholder:font-medium placeholder:text-ink/60 ${side ? 'bg-p2' : 'bg-p1'}`} />
    </label>
  )
}

const cleanCode = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4)

/** Set up a room, or change names and leave it once you are in. */
export function PlayersSheet({ invite, onClose }: { invite: string; onClose: () => void }) {
  const { session, room, me, send } = useRoom()
  const ref = useRef<HTMLDialogElement>(null)
  const inRoom = session !== null && !invite
  const [mode, setMode] = useState<'live' | 'one-phone'>(invite ? 'live' : (session?.mode ?? 'live'))
  const [name, setName] = useState(me !== null ? room.players[me] : session ? room.players[0] : '')
  const [second, setSecond] = useState(session?.mode === 'one-phone' ? room.players[1] : '')
  const [code, setCode] = useState(cleanCode(invite))
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog?.open) dialog?.showModal()
  }, [])

  const mine = (fallback: string) => name.trim() || fallback
  const create = () => { store.createRoom(mine('Player 1')); onClose() }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (inRoom && me !== null) send({ type: 'name', side: me, name: mine(room.players[me]) })
    else if (mode === 'one-phone') store.playOnePhone([mine('Player 1'), second.trim() || 'Player 2'])
    else if (code.length === 4) store.joinRoom(code, mine('Player 2'))
    else return create()
    onClose()
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="players-title"
      onCancel={(e) => { e.preventDefault(); if (session) onClose() }}
      className="max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-velvet p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-paper backdrop:bg-night/80 sm:rounded-3xl"
    >
      <form onSubmit={submit} className="grid gap-5">
        <div className="flex items-center justify-between">
          <h2 id="players-title" className="font-display text-3xl">{invite ? `Join room ${cleanCode(invite)}` : inRoom ? 'Players' : "Let's play"}</h2>
          {session && <IconButton label="Close" onClick={onClose}><X /></IconButton>}
        </div>

        {inRoom && me !== null ? (
          <>
            <NameInput id="my-name" side={me} label="Your name" value={name} onChange={(e) => setName(e.target.value)} />
            <RoomPanel />
            <Button type="submit">Save</Button>
          </>
        ) : (
          <>
            {!invite && !inRoom && (
              <fieldset className="grid grid-cols-2 gap-2">
                <legend className="sr-only">How are you playing?</legend>
                {([['live', 'Two phones', 'Synced live'], ['one-phone', 'One phone', 'One taps for both']] as const).map(([id, title, text]) => (
                  <label key={id} className={`cursor-pointer rounded-2xl border-2 p-3 text-center has-focus-visible:border-paper ${mode === id ? 'border-lamp bg-night' : 'border-transparent bg-night/50'}`}>
                    <input type="radio" name="mode" checked={mode === id} onChange={() => setMode(id)} className="sr-only" />
                    <b className="block text-lg leading-snug">{title}</b><span className="block text-sm leading-snug text-haze">{text}</span>
                  </label>
                ))}
              </fieldset>
            )}

            {mode === 'one-phone' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <NameInput id="player-1" side={0} label="First player" placeholder="Player 1" value={name} onChange={(e) => setName(e.target.value)} />
                  <NameInput id="player-2" side={1} label="Second player" placeholder="Player 2" value={second} onChange={(e) => setSecond(e.target.value)} />
                </div>
                <Button type="submit">{inRoom ? 'Save' : 'Enter the game room'}</Button>
              </>
            ) : (
              <>
                <NameInput id="my-name" side={invite || code ? 1 : 0} label="Your name" value={name} onChange={(e) => setName(e.target.value)} />
                {invite ? <Button type="submit">Join the room</Button> : (
                  <>
                    <Button onClick={create} disabled={code.length > 0}>Create a room</Button>
                    <div className="grid gap-1.5">
                      <label htmlFor="room-code" className="font-semibold">Or join with a code</label>
                      <div className="grid grid-cols-[1fr_auto] gap-2">
                        <input
                          id="room-code" value={code} autoCapitalize="characters" autoComplete="off" spellCheck={false}
                          onChange={(e) => setCode(cleanCode(e.target.value))}
                          className="h-14 w-full min-w-0 rounded-2xl bg-paper text-center font-display text-3xl tracking-[.2em] text-ink"
                        />
                        <Button type="submit" look={code.length === 4 ? 'lamp' : 'quiet'} disabled={code.length !== 4}>Join</Button>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}

        {inRoom && (leaving ? (
          <div className="grid grid-cols-2 gap-3">
            <p className="col-span-2 text-center font-bold">Leave and clear the scores on this phone?</p>
            <Button look="quiet" onClick={() => setLeaving(false)}>Stay</Button>
            <Button onClick={() => { store.leave(); onClose() }}>Leave</Button>
          </div>
        ) : <Button look="quiet" onClick={() => setLeaving(true)}>Change how you play</Button>)}
      </form>
    </dialog>
  )
}
