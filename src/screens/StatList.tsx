import { useRoom } from '../state/useRoom'

/** Only shows games that have actually been played. */
export function StatList() {
  const { room: { stats: s, players } } = useRoom()
  const pair = (a: string | number, b: string | number) => [a, b] as const
  const secs = (ms: number | null) => (ms === null ? '-' : `${(ms / 1000).toFixed(1)} s`)

  const versus = [
    s.duels.wins[0] + s.duels.wins[1] > 0 && ['Head-to-head wins', pair(...s.duels.wins)],
    s.votes[0] + s.votes[1] > 0 && ['Voted most likely', pair(...s.votes)],
    s.five.tried[0] + s.five.tried[1] > 0 && ['Best 5-second streak', pair(...s.five.best)],
    s.five.nailed[0] + s.five.nailed[1] > 0 && ['Fastest 5-second answer', pair(secs(s.five.fastest[0]), secs(s.five.fastest[1]))],
    s.lies.fooled[0] + s.lies.fooled[1] + s.lies.caught[0] + s.lies.caught[1] > 0 && ['Lies caught', pair(...s.lies.caught)],
    s.words.slips[0] + s.words.slips[1] > 0 && ['Hesitated', pair(...s.words.slips)],
    s.closer.found[0] + s.closer.found[1] > 0 && ['Characters guessed', pair(...s.closer.found)],
    s.closer.found[0] + s.closer.found[1] > 0 && ['Fewest questions', pair(s.closer.fewest[0] ?? '-', s.closer.fewest[1] ?? '-')],
    s.beat[0] + s.beat[1] > 0 && ['Stayed on beat', pair(...s.beat)],
    s.known.asked[0] + s.known.asked[1] > 0 && ['Knows the other', pair(...s.known.right)],
    s.fingers[0] + s.fingers[1] > 0 && ['Fingers down', pair(...s.fingers)],
  ].filter((row) => row !== false) as [string, readonly [string | number, string | number]][]

  const shared = [
    ['Cards played', s.cards],
    s.team.tried > 0 && ['Won as a team', `${s.team.won} of ${s.team.tried}`],
    s.sync.total > 0 && ['Same pick', `${s.sync.matched} of ${s.sync.total}`],
    s.takes.agreed + s.takes.split > 0 && ['Hot takes you agreed on', `${s.takes.agreed} of ${s.takes.agreed + s.takes.split}`],
    s.words.slips[0] + s.words.slips[1] > 0 && ['Longest word chain', s.words.bestRally],
    s.meld.fewest !== null && ['Fastest same word', `${s.meld.fewest} ${s.meld.fewest === 1 ? 'try' : 'tries'}`],
    s.ranking.total > 0 && ['Ranked the same', `${s.ranking.same} of ${s.ranking.total}`],
  ].filter((row) => row !== false) as [string, string | number][]

  return (
    <div className="rounded-3xl bg-paper p-5 text-ink">
      {versus.length > 0 && (
        <table className="mb-3 w-full table-fixed border-b-2 border-ink/15">
          <thead>
            <tr className="font-bold">
              <td className="w-[44%]" />
              {players.map((name, i) => <th key={i} scope="col" className="px-1 pb-2"><span className={`block truncate rounded-lg px-2 py-1 ${i ? 'bg-p2' : 'bg-p1'}`}>{name}</span></th>)}
            </tr>
          </thead>
          <tbody>
            {versus.map(([label, values]) => (
              <tr key={label}>
                <th scope="row" className="py-2 text-left leading-tight font-semibold">{label}</th>
                {values.map((v, i) => <td key={i} className="text-center font-display text-2xl whitespace-nowrap">{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <dl>
        {shared.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3 py-1.5">
            <dt className="font-semibold">{label}</dt>
            <dd className="font-display text-2xl whitespace-nowrap">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
