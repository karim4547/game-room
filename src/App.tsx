import { MotionConfig } from 'framer-motion'
import { useEffect, useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { PlayersSheet } from './components/PlayersSheet'
import { setSound } from './lib/feedback'
import { Joining } from './screens/Joining'
import { Lobby } from './screens/Lobby'
import { StatsScreen } from './screens/StatsScreen'
import { Table } from './screens/Table'
import { loadSound, saveSound } from './state/session'
import { useRoom } from './state/useRoom'

/** A link like ?room=ABCD opens straight to joining, unless you are already in that room. */
function readInvite(current: string | null) {
  const code = new URLSearchParams(location.search).get('room')?.toUpperCase() ?? ''
  return /^[A-Z]{4}$/.test(code) && code !== current ? code : ''
}

function Room() {
  const { room, session, synced } = useRoom()
  const [invite, setInvite] = useState(() => readInvite(session?.mode === 'live' ? session.code : null))
  const [editing, setEditing] = useState(false)
  const [stats, setStats] = useState(false)
  const [sound, setSoundOn] = useState(loadSound)
  const onTable = room.screen === 'table'

  useEffect(() => { setSound(sound); saveSound(sound) }, [sound])
  useEffect(() => { window.scrollTo(0, 0) }, [onTable, stats])

  const close = () => {
    setEditing(false)
    setInvite('')
    history.replaceState(null, '', location.pathname)
  }

  if (session && !synced && !invite) return <Joining />
  return (
    <>
      {onTable ? <Table sound={sound} onSound={() => setSoundOn(!sound)} /> : (
        <>
          {stats ? <StatsScreen /> : <Lobby onEditPlayers={() => setEditing(true)} />}
          <BottomNav stats={stats} onStats={setStats} onPlayers={() => setEditing(true)} />
        </>
      )}
      {(editing || invite || !session) && <PlayersSheet key={session ? 'in' : 'out'} invite={invite} onClose={close} />}
    </>
  )
}

export default function App() {
  return <MotionConfig reducedMotion="user"><Room /></MotionConfig>
}
