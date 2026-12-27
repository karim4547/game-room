import { useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { setSound } from '../lib/feedback'
import { reduce } from './room'
import { RoomContext } from './context'
import { loadRoom, saveRoom } from './storage'
import { connect } from './transport'

export function RoomProvider({ children }: { children: ReactNode }) {
  const [room, apply] = useReducer(reduce, undefined, loadRoom)
  const transport = useMemo(() => connect(), [])

  useEffect(() => transport.subscribe(apply), [transport])
  useEffect(() => { saveRoom(room) }, [room])
  useEffect(() => { setSound(room.settings.sound) }, [room.settings.sound])

  const value = useMemo(() => ({ room, send: transport.send }), [room, transport])
  return <RoomContext value={value}>{children}</RoomContext>
}
