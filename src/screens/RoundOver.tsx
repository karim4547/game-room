import { useEffect } from 'react'
import { Button } from '../components/ui'
import { celebrate, feedback } from '../lib/feedback'
import { useRoom } from '../state/context'
import { ROUND_SIZE } from '../state/room'
import { StatList } from './StatList'

export function RoundOver() {
  const { room, send } = useRoom()
  useEffect(() => { feedback('good'); celebrate('big') }, [])
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-6">
      <h2 className="text-center font-display text-5xl leading-none">Round {room.stats.cards / ROUND_SIZE} done</h2>
      <StatList />
      <Button onClick={() => send({ type: 'continue' })}>Keep playing</Button>
      <Button look="quiet" onClick={() => send({ type: 'go', screen: 'lobby' })}>Pick another game</Button>
    </main>
  )
}
