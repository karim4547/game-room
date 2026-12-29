import type { ReactNode } from 'react'

/** The things that turn up in town, in the order of SOUVENIRS in data/places.ts. */
const DRAWINGS: ReactNode[] = [
  // string of lights
  <><path d="M4 14Q30 44 56 14" stroke="#fff0d9" strokeWidth="2" fill="none" />{[[10, 20], [20, 27], [30, 29], [40, 27], [50, 20]].map(([x, y], i) => <circle key={x} cx={x} cy={y + 4} r="4.5" fill={['#ff8577', '#ffcf6e', '#7fd8c4', '#f3a7c2', '#9dbcf5'][i]} />)}</>,
  // cat
  <><path d="M14 56V34Q14 22 22 22L20 10L28 17H36L44 10L42 24Q48 32 46 56Z" fill="#ff9d57" /><path d="M46 52Q60 50 54 34" stroke="#ff9d57" strokeWidth="5" strokeLinecap="round" fill="none" /><circle cx="27" cy="26" r="2.2" fill="#2a1020" /><circle cx="37" cy="26" r="2.2" fill="#2a1020" /><path d="M20 40H26M20 47H26M40 40H45" stroke="#c4633a" strokeWidth="3" /></>,
  // fountain
  <><path d="M30 34Q14 4 10 34M30 34Q46 4 50 34M30 34V10" stroke="#9dbcf5" strokeWidth="3" strokeLinecap="round" fill="none" /><path d="M26 32H34V46H26Z" fill="#b9b2d6" /><path d="M4 44H56L50 57H10Z" fill="#b9b2d6" /><ellipse cx="30" cy="44" rx="25" ry="4" fill="#4d8df0" /></>,
  // telescope
  <><path d="M30 34L16 57M30 34L44 57M30 34V57" stroke="#fff0d9" strokeWidth="3.5" strokeLinecap="round" /><g transform="rotate(-32 30 28)"><rect x="12" y="21" width="28" height="13" rx="3" fill="#c8b0f0" /><rect x="38" y="18" width="13" height="19" rx="3" fill="#ffcf6e" /></g></>,
  // food cart
  <><path d="M8 28H52V46H8Z" fill="#fff0d9" /><path d="M4 14H56L52 28H8Z" fill="#f47a62" /><path d="M17 14L18 28M30 14V28M43 14L42 28" stroke="#fff0d9" strokeWidth="6" /><circle cx="18" cy="50" r="7" fill="#2a1020" stroke="#ffcf6e" strokeWidth="2.5" /><circle cx="42" cy="50" r="7" fill="#2a1020" stroke="#ffcf6e" strokeWidth="2.5" /></>,
  // tree
  <><path d="M26 34H35L39 58H21Z" fill="#8a5a45" /><circle cx="18" cy="28" r="13" fill="#2f7a4f" /><circle cx="42" cy="28" r="13" fill="#2f7a4f" /><circle cx="30" cy="17" r="15" fill="#3fae74" /><circle cx="22" cy="20" r="2.5" fill="#ffcf6e" /><circle cx="37" cy="26" r="2.5" fill="#ffcf6e" /><circle cx="33" cy="12" r="2.5" fill="#ffcf6e" /></>,
  // balloon
  <><path d="M30 3Q53 5 51 24Q49 36 37 44H23Q11 36 9 24Q7 5 30 3Z" fill="#f3a7c2" /><path d="M30 3Q41 14 35 44H25Q19 14 30 3Z" fill="#fff0d9" /><path d="M24 44L26 50M36 44L34 50" stroke="#fff0d9" strokeWidth="1.5" /><rect x="24" y="49" width="12" height="9" rx="2" fill="#a8663f" /></>,
  // fireworks
  <>{[[20, 24, '#ffcf6e'], [42, 16, '#ff8577'], [40, 42, '#7fd8c4']].map(([x, y, c]) => <g key={String(c)} stroke={String(c)} strokeWidth="3" strokeLinecap="round">{Array.from({ length: 8 }, (_, i) => { const a = (Math.PI / 4) * i; const p = (r: number) => `${Number(x) + Math.cos(a) * r} ${Number(y) + Math.sin(a) * r}`; return <path key={i} d={`M${p(5)}L${p(12)}`} /> })}</g>)}</>,
]

export const Souvenir = ({ index, className }: { index: number; className?: string }) => <svg viewBox="0 0 60 60" className={className} aria-hidden>{DRAWINGS[index]}</svg>
