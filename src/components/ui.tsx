import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { feedback } from '../lib/feedback'

const LOOKS = {
  lamp: 'bg-lamp text-ink',
  paper: 'bg-paper text-ink',
  p1: 'bg-p1 text-ink',
  p2: 'bg-p2 text-ink',
  quiet: 'bg-rail text-paper',
  velvet: 'bg-velvet text-paper',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { look?: keyof typeof LOOKS; silent?: boolean }

export function Button({ look = 'lamp', silent, className = '', onClick, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      onClick={(e) => { if (!silent) feedback('tap'); onClick?.(e) }}
      className={`flex min-h-13 min-w-0 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-center text-lg leading-tight font-bold transition-transform active:scale-95 disabled:opacity-45 disabled:active:scale-100 ${LOOKS[look]} ${className}`}
    />
  )
}

export function IconButton({ label, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} {...rest} className="grid size-11 shrink-0 place-items-center rounded-xl text-paper transition-transform active:scale-90">
      {children}
    </button>
  )
}

export function Toggle({ on, onChange, children }: { on: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => { feedback('tap'); onChange(!on) }} className="flex min-h-11 items-center gap-2.5 self-center rounded-xl px-2 font-semibold">
      <span className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${on ? 'bg-lamp' : 'bg-rail'}`}>
        <span className={`size-5 rounded-full transition-transform ${on ? 'translate-x-5 bg-ink' : 'bg-paper'}`} />
      </span>
      {children}
    </button>
  )
}
