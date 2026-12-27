import confetti from 'canvas-confetti'

type Kind = 'tap' | 'good' | 'bad'

// iPhones ignore navigator.vibrate, so every buzz also has a short sound.
const VIBRATION: Record<Kind, number | number[]> = { tap: 12, good: [20, 40, 30], bad: [160, 60, 160] }
const NOTES: Record<Kind, { type: OscillatorType; notes: [hz: number, at: number, length: number][] }> = {
  tap: { type: 'sine', notes: [[520, 0, 0.05]] },
  good: { type: 'sine', notes: [[523, 0, 0.1], [784, 0.09, 0.18]] },
  bad: { type: 'sawtooth', notes: [[130, 0, 0.16], [98, 0.18, 0.26]] },
}

let sound = true
let audio: AudioContext | null = null
export const setSound = (on: boolean) => void (sound = on)

export function feedback(kind: Kind) {
  try {
    navigator.vibrate?.(VIBRATION[kind])
    if (!sound) return
    audio ??= new AudioContext()
    void audio.resume()
    const { type, notes } = NOTES[kind]
    for (const [hz, at, length] of notes) {
      const start = audio.currentTime + at
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      osc.type = type
      osc.frequency.value = hz
      gain.gain.setValueAtTime(kind === 'tap' ? 0.05 : 0.12, start)
      gain.gain.exponentialRampToValueAtTime(0.001, start + length)
      osc.connect(gain).connect(audio.destination)
      osc.start(start)
      osc.stop(start + length)
    }
  } catch {
    // No sound or vibration here. The screen still shows what happened.
  }
}

const COLORS = ['#ff8577', '#7fd8c4', '#ffcf6e', '#f3a7c2', '#fff0d9']

export function celebrate(size: 'small' | 'big' = 'small') {
  const base = { colors: COLORS, disableForReducedMotion: true, zIndex: 60 }
  if (size === 'small') return void confetti({ ...base, particleCount: 45, spread: 65, startVelocity: 32, origin: { y: 0.55 } })
  void confetti({ ...base, particleCount: 80, angle: 60, spread: 70, origin: { x: 0, y: 0.7 } })
  void confetti({ ...base, particleCount: 80, angle: 120, spread: 70, origin: { x: 1, y: 0.7 } })
}

/** The drum in Say It on Beat. A low hit on the first of every four. */
export function drum(accent: boolean) {
  if (!sound) return
  try {
    audio ??= new AudioContext()
    void audio.resume()
    const t = audio.currentTime
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.frequency.setValueAtTime(accent ? 170 : 420, t)
    osc.frequency.exponentialRampToValueAtTime(accent ? 45 : 220, t + 0.12)
    gain.gain.setValueAtTime(accent ? 0.5 : 0.16, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + (accent ? 0.2 : 0.09))
    osc.connect(gain).connect(audio.destination)
    osc.start(t)
    osc.stop(t + 0.22)
  } catch {
    // The highlight still shows the beat.
  }
}
