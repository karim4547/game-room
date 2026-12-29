import { Map, Trophy, Users } from 'lucide-react'
import { feedback } from '../lib/feedback'

export function BottomNav({ stats, onStats, onPlayers }: { stats: boolean; onStats: (open: boolean) => void; onPlayers: () => void }) {
  const items = [
    { label: 'Town', icon: Map, on: !stats, go: () => onStats(false) },
    { label: 'Scores', icon: Trophy, on: stats, go: () => onStats(true) },
    { label: 'Players', icon: Users, on: false, go: onPlayers },
  ]
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-velvet bg-night pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid h-18 max-w-md grid-cols-3">
        {items.map(({ label, icon: Icon, on, go }) => (
          <button key={label} type="button" aria-current={on ? 'page' : undefined} onClick={() => { feedback('tap'); go() }} className={`grid place-content-center justify-items-center gap-1 text-sm font-bold ${on ? 'text-lamp' : 'text-haze'}`}>
            <Icon size={24} aria-hidden />{label}
          </button>
        ))}
      </div>
    </nav>
  )
}
