import { useSyncExternalStore } from 'react'
import { seatOf, store } from './store'

export function useRoom() {
  const view = useSyncExternalStore(store.subscribe, store.getView)
  return { ...view, me: seatOf(view.session), send: store.send }
}
