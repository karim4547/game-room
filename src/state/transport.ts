import type { Action } from './room'

/**
 * Where actions travel. The app sends every action through a transport and
 * applies whatever comes back. Today that is this phone only.
 *
 * To add live rooms, write one more object with this shape (for example a
 * Supabase Realtime channel named after the room code), and return it from
 * `connect` when the mode calls for it. No game or screen has to change.
 */
export interface Transport {
  send(action: Action): void
  subscribe(apply: (action: Action) => void): () => void
}

export function connect(): Transport {
  const listeners = new Set<(action: Action) => void>()
  return {
    send: (action) => listeners.forEach((apply) => apply(action)),
    subscribe(apply) {
      listeners.add(apply)
      return () => void listeners.delete(apply)
    },
  }
}
