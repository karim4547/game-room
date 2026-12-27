import { createContext, useContext } from 'react'
import type { Action, RoomState } from './room'

export const RoomContext = createContext<{ room: RoomState; send: (action: Action) => void } | null>(null)

export function useRoom() {
  const value = useContext(RoomContext)
  if (!value) throw new Error('useRoom needs <RoomProvider> above it')
  return value
}
