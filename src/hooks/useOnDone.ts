import { useEffect, useEffectEvent, useRef } from 'react'

/** Runs when the card finishes, on both phones, whoever finished it. Not after a reload. */
export function useOnDone(done: boolean, run: () => void) {
  const before = useRef(done)
  const fire = useEffectEvent(run)
  useEffect(() => {
    if (done && !before.current) fire()
    before.current = done
  }, [done])
}
