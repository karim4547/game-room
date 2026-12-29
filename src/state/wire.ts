import { RealtimeClient } from '@supabase/realtime-js'
import { SUPABASE_KEY, SUPABASE_URL } from '../config'
import type { Action } from './room'
import type { Snapshot } from './session'

/** Raise this when the rules change, so an old page and a new one never mix. */
const WIRE_VERSION = 4

export type Message =
  /** Guest to host: "I'm here", what I have, and anything not confirmed yet. */
  | { type: 'hello'; from: string; epoch: string; rev: number; sentAt: number; pending: { n: number; action: Action }[] }
  /** Host to guest. `snapshot` is null when the guest is already up to date. */
  | { type: 'state'; to: string | null; ack: number; snapshot: Snapshot | null; sentAt: number | null; hostTime: number }

export interface Wire {
  send(message: Message): void
  close(): void
}

/** A private line for one room code. To use something other than Supabase, replace only this. */
export function openWire(code: string, onMessage: (m: Message) => void, onReady: () => void): Wire {
  const client = new RealtimeClient(`${SUPABASE_URL}/realtime/v1`, { params: { apikey: SUPABASE_KEY } })
  const channel = client.channel(`game-room:v${WIRE_VERSION}:${code}`, { config: { broadcast: { self: false } } })
  let ready = false
  channel
    .on('broadcast', { event: 'm' }, ({ payload }) => onMessage(payload as Message))
    .subscribe((status) => {
      ready = status === 'SUBSCRIBED'
      if (ready) onReady()
    })
  return {
    send(message) {
      if (ready) void channel.send({ type: 'broadcast', event: 'm', payload: message })
    },
    close() {
      ready = false
      void client.removeAllChannels()
      void client.disconnect()
    },
  }
}
