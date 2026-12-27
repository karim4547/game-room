import { Check, Share2 } from 'lucide-react'
import { useState } from 'react'
import { useRoom } from '../state/useRoom'
import { Button } from './ui'

/** The room code, who is here, and a link to send the other player. */
export function RoomPanel() {
  const { room, me, link } = useRoom()
  const [copied, setCopied] = useState(false)
  if (me === null) return null
  const them = room.players[me ? 0 : 1]
  const url = `${location.origin}${location.pathname}?room=${room.code}`

  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ title: 'Game Room', text: `Join my game room, code ${room.code}`, url })
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // They closed the share sheet. The code is still on screen.
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-3xl bg-rail p-4">
      <div className="min-w-0">
        <p className="font-display text-3xl leading-none tracking-[.12em] text-lamp">{room.code}</p>
        <p role="status" className="mt-1.5 flex items-center gap-2 leading-tight font-semibold">
          <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${link === 'together' ? 'bg-p2' : 'bg-lamp'}`} />
          {link === 'together' ? `${them} is here` : link === 'connecting' ? 'Connecting...' : `Waiting for ${them === 'Player 2' ? 'the other player' : them}`}
        </p>
      </div>
      {link !== 'together' && (
        <Button className="shrink-0" onClick={share}>{copied ? <Check aria-hidden /> : <Share2 aria-hidden />}{copied ? 'Copied' : 'Send link'}</Button>
      )}
    </div>
  )
}
