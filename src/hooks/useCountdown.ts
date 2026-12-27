import { useEffect, useEffectEvent, useState } from 'react'

/** Milliseconds left on a timer that began at `startedAt`. Calls `onEnd` once at zero. */
export function useCountdown(startedAt: number | null, total: number, onEnd: () => void) {
  const [now, setNow] = useState(() => Date.now())
  const end = useEffectEvent(onEnd)

  useEffect(() => {
    if (startedAt === null) return
    const tick = () => {
      const t = Date.now()
      setNow(t)
      if (t - startedAt >= total) {
        clearInterval(id)
        end()
      }
    }
    const id = setInterval(tick, 50)
    return () => clearInterval(id)
  }, [startedAt, total])

  if (startedAt === null) return total
  return Math.min(total, Math.max(0, total - (now - startedAt)))
}
