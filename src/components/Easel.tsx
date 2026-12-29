import { Trash2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { INKS } from '../data/inks'
import { feedback } from '../lib/feedback'
import type { InkStep, Stroke } from '../state/room'
import { Canvas } from './Canvas'
import { IconButton } from './ui'

const NAMES = ['Black', 'Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Brown', 'Eraser']
const WIDTHS = [4, 11]

/** Paper plus colors, two brush sizes, undo and clear. */
export function Easel({ strokes, onInk, label }: { strokes: Stroke[]; onInk: (step: InkStep) => void; label: string }) {
  const [color, setColor] = useState(0)
  const [width, setWidth] = useState(WIDTHS[0])
  const eraser = color === INKS.length - 1
  return (
    <div className="mx-auto grid w-full max-w-[min(24rem,52dvh)] gap-2">
      <Canvas strokes={strokes} color={color} width={eraser ? 18 : width} onInk={onInk} label={label} />
      <div className="flex justify-between gap-1">
        {INKS.map((ink, i) => (
          <button key={ink} type="button" aria-label={NAMES[i]} aria-pressed={color === i} onClick={() => { feedback('tap'); setColor(i) }} className="grid h-11 min-w-0 flex-1 place-items-center">
            <span className={`size-7 rounded-full border-2 ${color === i ? 'scale-125 border-lamp' : 'border-paper/40'} ${i === INKS.length - 1 ? 'border-dashed' : ''}`} style={{ background: ink }} />
          </button>
        ))}
      </div>
      <div className="flex items-center justify-center gap-2">
        {WIDTHS.map((w) => (
          <button key={w} type="button" aria-label={w === WIDTHS[0] ? 'Thin brush' : 'Thick brush'} aria-pressed={width === w} onClick={() => setWidth(w)} className={`grid size-11 place-items-center rounded-xl ${width === w ? 'bg-paper' : 'bg-rail'}`}>
            <span className={`rounded-full ${width === w ? 'bg-ink' : 'bg-paper'}`} style={{ width: w * 1.6, height: w * 1.6 }} />
          </button>
        ))}
        <span className="w-4" />
        <IconButton label="Undo" onClick={() => onInk({ do: 'undo' })}><Undo2 /></IconButton>
        <IconButton label="Clear" onClick={() => onInk({ do: 'clear' })}><Trash2 /></IconButton>
      </div>
    </div>
  )
}
