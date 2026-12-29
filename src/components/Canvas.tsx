import { useCallback, useEffect, useRef, type PointerEvent } from 'react'
import { INKS } from '../data/inks'
import type { InkStep, Stroke } from '../state/room'

const SIZE = 256
/** How often a line in progress is sent to the other phone. */
const SEND_EVERY = 180

const pack = (x: number, y: number) => [x, y].map((v) => Math.min(255, Math.max(0, Math.round(v))).toString(16).padStart(2, '0')).join('')

function paint(ctx: CanvasRenderingContext2D, { color, width, p }: Stroke) {
  ctx.strokeStyle = ctx.fillStyle = INKS[color] ?? INKS[0]
  ctx.lineWidth = width
  ctx.beginPath()
  for (let i = 0; i < p.length; i += 4) {
    const x = parseInt(p.slice(i, i + 2), 16)
    const y = parseInt(p.slice(i + 2, i + 4), 16)
    if (i === 0) ctx.moveTo(x, y)
    ctx.lineTo(x + (p.length === 4 ? 0.1 : 0), y)
  }
  ctx.stroke()
}

/** A square of paper. Give it `onInk` to draw on it, or leave that out to only show it. */
export function Canvas({ strokes, color = 0, width = 4, onInk, label }: { strokes: Stroke[]; color?: number; width?: number; onInk?: (step: InkStep) => void; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  /** The part of the current line that has not been sent yet. */
  const fresh = useRef<{ stroke: Stroke; sent: boolean; at: number; last: string; joint: string } | null>(null)

  const redraw = useCallback(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const pixels = Math.round(canvas.clientWidth * Math.min(3, devicePixelRatio || 1))
    if (canvas.width !== pixels) canvas.width = canvas.height = pixels
    ctx.setTransform(pixels / SIZE, 0, 0, pixels / SIZE, 0, 0)
    ctx.clearRect(0, 0, SIZE, SIZE)
    ctx.lineCap = ctx.lineJoin = 'round'
    strokes.forEach((s) => paint(ctx, s))
    if (fresh.current) {
      // Start from the last point already sent, so the line has no gap while a piece travels.
      const { stroke, joint } = fresh.current
      paint(ctx, { ...stroke, p: joint + stroke.p })
    }
  }, [strokes])

  useEffect(() => {
    redraw()
    const watch = new ResizeObserver(redraw)
    if (ref.current) watch.observe(ref.current)
    return () => watch.disconnect()
  }, [redraw])

  const point = (e: PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect()
    return pack(((e.clientX - box.left) / box.width) * SIZE, ((e.clientY - box.top) / box.height) * SIZE)
  }
  const flush = () => {
    const f = fresh.current
    if (!f || !f.stroke.p) return
    onInk?.(f.sent ? { do: 'extend', p: f.stroke.p } : { do: 'start', stroke: f.stroke })
    f.sent = true
    f.at = Date.now()
    f.joint = f.last
    f.stroke = { ...f.stroke, p: '' }
  }

  return (
    <canvas
      ref={ref} role="img" aria-label={label}
      className={`mx-auto aspect-square w-full rounded-3xl bg-paper ${onInk ? 'cursor-crosshair touch-none' : ''}`}
      onPointerDown={onInk && ((e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        const p = point(e)
        fresh.current = { stroke: { color, width, p }, sent: false, at: Date.now(), last: p, joint: '' }
        redraw()
      })}
      onPointerMove={onInk && ((e) => {
        const f = fresh.current
        if (!f) return
        const p = point(e)
        if (p === f.last) return
        f.stroke.p += p
        f.last = p
        redraw()
        if (Date.now() - f.at > SEND_EVERY) flush()
      })}
      onPointerUp={onInk && (() => { flush(); fresh.current = null })}
      onPointerCancel={onInk && (() => { flush(); fresh.current = null })}
    />
  )
}
