import { MotionConfig } from 'framer-motion'
import { useEffect, useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { PlayersSheet } from './components/PlayersSheet'
import { Lobby } from './screens/Lobby'
import { StatsScreen } from './screens/StatsScreen'
import { Table } from './screens/Table'
import { useRoom } from './state/context'
import { RoomProvider } from './state/RoomProvider'

function Room() {
  const { room } = useRoom()
  const [editing, setEditing] = useState(false)
  const edit = () => setEditing(true)

  useEffect(() => { window.scrollTo(0, 0) }, [room.screen])

  return (
    <>
      {room.screen === 'table' ? <Table /> : (
        <>
          {room.screen === 'stats' ? <StatsScreen /> : <Lobby onEditPlayers={edit} />}
          <BottomNav onPlayers={edit} />
        </>
      )}
      {(editing || !room.ready) && <PlayersSheet onClose={() => setEditing(false)} />}
    </>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RoomProvider><Room /></RoomProvider>
    </MotionConfig>
  )
}
