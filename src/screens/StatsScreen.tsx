import { useState } from 'react'
import { Button } from '../components/ui'
import { useRoom } from '../state/useRoom'
import { Shelf } from '../town/Shelf'
import { StatList } from './StatList'

export function StatsScreen() {
  const { room, me, send } = useRoom()
  const [asking, setAsking] = useState(false)
  const [a, b] = room.stats.votes
  const headline = a === b ? "Tonight's score" : `${room.players[a > b ? 0 : 1]} is the likely one`

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-4 pt-[max(2rem,env(safe-area-inset-top))] pb-28">
      <h1 className="font-display text-4xl leading-none text-balance">{room.stats.cards ? headline : 'No cards played yet'}</h1>
      {room.stats.cards === 0 ? (
        <>
          <p className="text-lg text-haze">Votes, streaks and matching picks show up here as you play.</p>
          <Button onClick={() => send({ type: 'open', table: 'mix' })}>Mix it up</Button>
        </>
      ) : (
        <>
          <StatList />
          {asking ? (
            <div className="grid grid-cols-2 gap-3">
              <p className="col-span-2 text-center text-lg font-bold">{me === null ? 'Clear every score? The town stays lit.' : 'Clear every score for both of you? The town stays lit.'}</p>
              <Button look="velvet" onClick={() => setAsking(false)}>Keep them</Button>
              <Button onClick={() => { send({ type: 'reset-stats' }); setAsking(false) }}>Clear scores</Button>
            </div>
          ) : <Button look="velvet" onClick={() => setAsking(true)}>Start a new session</Button>}
        </>
      )}
      <Shelf />
    </main>
  )
}
