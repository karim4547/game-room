import type { ReactNode } from 'react'
import type { PlaceId } from '../data/places'

const DARK = '#1a0d18'
const GLOW = '#ffcf6e'

/** Every building has six windows. Each finished card there lights one. */
export const WINDOWS = 6

type Lit = (window: number) => string

const DRAWINGS: Record<PlaceId, (lit: Lit) => ReactNode> = {
  // A tall brick house with a roof terrace and an umbrella of lights.
  rooftop: (lit) => (
    <>
      <path d="M38 62H122V150H38Z" fill="#7a3f5a" />
      <path d="M32 54H128V64H32Z" fill="#f3a7c2" />
      <path d="M40 54V34M120 54V34M40 34Q80 48 120 34" stroke="#f3a7c2" strokeWidth="3" fill="none" />
      {[54, 67, 80, 93, 106].map((x, i) => <circle key={x} cx={x} cy={[40, 43, 44, 43, 40][i]} r="3" fill={GLOW} />)}
      <path d="M62 54V40H76V54M84 54V46H98V54" fill="#fff0d9" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={48 + (i % 3) * 24} y={74 + Math.floor(i / 3) * 24} width="15" height="16" rx="3" fill={lit(i)} />)}
      <path d="M70 150V126H90V150Z" fill="#fff0d9" />
    </>
  ),
  // Low and wide, with a big screen and a joystick on the roof.
  arcade: (lit) => (
    <>
      <path d="M14 66Q14 54 26 54H134Q146 54 146 66V150H14Z" fill="#2f5aa8" />
      <path d="M80 54V32" stroke="#fff0d9" strokeWidth="6" /><circle cx="80" cy="24" r="13" fill="#f47a62" />
      <rect x="24" y="64" width="112" height="24" rx="6" fill={DARK} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={31 + i * 17} y="70" width="12" height="12" rx={i % 2 ? 6 : 2} fill={lit(i)} />)}
      <path d="M14 96H146V106H14Z" fill="#7fd8c4" />
      <path d="M26 150V114H54V150ZM106 150V114H134V150Z" fill="#9dbcf5" />
      <path d="M64 150V112H96V150Z" fill="#fff0d9" /><path d="M80 112V150" stroke="#2f5aa8" strokeWidth="3" />
    </>
  ),
  // A little theater: curtains, steps and a round front.
  stage: (lit) => (
    <>
      <path d="M22 150V70Q22 26 80 26T138 70V150Z" fill="#c4473f" />
      <path d="M34 134V78Q34 44 80 44T126 78V134Z" fill={DARK} />
      <path d="M34 134V78Q34 44 80 44Q66 92 48 100Q50 120 46 134Z" fill="#f47a62" />
      <path d="M126 134V78Q126 44 80 44Q94 92 112 100Q110 120 114 134Z" fill="#f47a62" />
      <path d="M80 74L108 134H52Z" fill={GLOW} opacity=".35" />
      <path d="M80 92V130M72 134H88" stroke="#fff0d9" strokeWidth="4" strokeLinecap="round" /><circle cx="80" cy="90" r="7" fill="#fff0d9" />
      <path d="M14 134H146V142H14ZM8 142H152V150H8Z" fill="#fff0d9" />
      {[0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI * (0.86 - i * 0.144); return <circle key={i} cx={80 + Math.cos(a) * 52} cy={78 - Math.sin(a) * 43} r="5" fill={lit(i)} /> })}
    </>
  ),
  // A round vault door set into the hill.
  vault: (lit) => (
    <>
      <path d="M8 150Q14 44 80 40T152 150Z" fill="#4a4668" />
      <circle cx="80" cy="102" r="44" fill="#b9b2d6" /><circle cx="80" cy="102" r="35" fill="#6f698f" />
      {[0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 3) * i + Math.PI / 6; return <circle key={i} cx={80 + Math.cos(a) * 26} cy={102 + Math.sin(a) * 26} r="5.5" fill={lit(i)} /> })}
      <path d="M80 86V118M64 102H96" stroke="#fff0d9" strokeWidth="5" strokeLinecap="round" /><circle cx="80" cy="102" r="7" fill="#fff0d9" />
    </>
  ),
  // A crooked house with a big slanted studio window.
  attic: (lit) => (
    <>
      <path d="M36 150L30 84H130L124 150Z" fill="#a8663f" />
      <path d="M20 88L62 24L140 88Z" fill="#5d3a7a" />
      <path d="M112 62V30H126V74Z" fill="#a8663f" />
      <g transform="translate(47 50)">{[0, 1, 2, 3].map((i) => <rect key={i} x={(i % 2) * 19} y={Math.floor(i / 2) * 16} width="17" height="14" rx="2" fill={lit(i)} />)}</g>
      <rect x="44" y="98" width="20" height="20" rx="3" fill={lit(4)} /><rect x="98" y="98" width="20" height="20" rx="3" fill={lit(5)} />
      <path d="M71 150V108Q81 96 91 108V150Z" fill="#c8b0f0" />
      <path d="M128 150L136 112L144 150M131 136H141" stroke="#fff0d9" strokeWidth="3" fill="none" /><rect x="126" y="108" width="20" height="17" rx="2" fill="#fff0d9" /><path d="M130 120Q134 110 138 117T143 113" stroke="#e0453a" strokeWidth="2.5" fill="none" />
    </>
  ),
  // The old room: a warm house with a card for a sign.
  lounge: (lit) => (
    <>
      <path d="M24 74H136V150H24Z" fill="#12605a" />
      <path d="M12 78L34 40H126L148 78Z" fill="#8a4a3a" />
      <path d="M40 40V24H54V40Z" fill="#8a4a3a" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={[32, 47, 100, 115, 32, 115][i]} y={i < 4 ? 88 : 114} width="13" height="18" rx="2" fill={lit(i)} />)}
      <path d="M68 150V104H92V150Z" fill={GLOW} />
      <g transform="rotate(-9 74 66)"><rect x="62" y="50" width="22" height="30" rx="4" fill="#ff8577" /></g>
      <g transform="rotate(9 88 66)"><rect x="77" y="50" width="22" height="30" rx="4" fill="#fff0d9" /><path d="M88 58L94 66L88 74L82 66Z" fill="#c4473f" /></g>
    </>
  ),
}

export function Building({ place, lights, className }: { place: PlaceId; lights: number; className?: string }) {
  return <svg viewBox="0 0 160 150" className={className} aria-hidden>{DRAWINGS[place]((i) => (i < lights ? GLOW : DARK))}</svg>
}

/** A little lantern person in the player's color. */
export function Walker({ side, className }: { side: 0 | 1; className?: string }) {
  return (
    <svg viewBox="0 0 40 52" className={className} aria-hidden>
      <path d={side ? 'M20 4Q36 6 35 28V46Q30 52 25 46Q20 52 15 46Q10 52 5 46V28Q4 6 20 4Z' : 'M20 4Q38 10 36 32Q36 50 20 50T4 32Q2 10 20 4Z'} fill={side ? 'var(--color-p2)' : 'var(--color-p1)'} stroke="#2a1020" strokeWidth="2.5" />
      <circle cx="14" cy="23" r="3" fill="#2a1020" /><circle cx="26" cy="23" r="3" fill="#2a1020" />
      <path d="M16 31Q20 35 24 31" stroke="#2a1020" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  )
}
