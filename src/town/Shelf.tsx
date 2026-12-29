import { SOUVENIRS } from '../data/places'
import { useRoom } from '../state/useRoom'
import { Souvenir } from './Souvenir'

/** Everything the town can bring you, found or not. */
export function Shelf() {
  const { room: { world } } = useRoom()
  return (
    <section aria-labelledby="shelf" className="rounded-3xl bg-velvet p-5">
      <h2 id="shelf" className="mb-3 font-display text-2xl">Found in town</h2>
      <ul className="grid grid-cols-4 gap-x-2 gap-y-4">
        {SOUVENIRS.map(({ at, name }, i) => {
          const found = world.lights >= at
          return (
            <li key={name} className="grid justify-items-center gap-1 text-center text-sm leading-tight">
              <Souvenir index={i} className={`size-13 ${found ? '' : 'opacity-30 brightness-0 invert'}`} />
              <span className={found ? 'font-semibold' : 'text-haze'}>{found ? name.replace(/^An? /, '').replace(/^\w/, (c) => c.toUpperCase()) : `${at} lights`}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
