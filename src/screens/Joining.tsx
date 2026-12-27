import { useEffect, useState } from 'react'
import { Button } from '../components/ui'
import { store } from '../state/store'
import { useRoom } from '../state/useRoom'

/** Shown to a guest until the phone that made the room answers. */
export function Joining() {
  const { room, link } = useRoom()
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setSlow(true), 7000)
    return () => clearTimeout(id)
  }, [])

  return (
    <main className="mx-auto grid min-h-dvh max-w-sm place-content-center gap-5 px-6 text-center">
      <p className="font-display text-6xl tracking-[.12em] text-lamp">{room.code}</p>
      <h1 className="font-display text-3xl leading-tight" role="status">{!slow ? 'Joining the room...' : link === 'connecting' ? "Can't connect" : 'Nobody is in this room yet'}</h1>
      {slow && <p className="text-lg text-haze">{link === 'connecting' ? 'Check your internet. This keeps trying.' : 'Check the code, and ask the other player to keep Game Room open on their screen.'}</p>}
      <Button look="velvet" onClick={() => store.leave()}>Use another code</Button>
    </main>
  )
}
