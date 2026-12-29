import type { Side } from '../engine/types'
import { randomCode } from '../engine/deck'
import { learnClock, now, resetClock } from '../lib/clock'
import { freshRoom, reduce, type Action, type RoomState } from './room'
import { loadSaved, loadWorld, save, saveWorld, type Session, type Snapshot } from './session'
import { openWire, type Message, type Wire } from './wire'

/*
 * How a live room stays in step:
 *  - The phone that made the room (the host) holds the real state.
 *  - The guest applies its own taps at once, then sends them to the host.
 *  - The host applies them in order and sends the result back.
 *  - The guest says hello every few seconds, with any tap not confirmed yet.
 *    So a dropped message or a locked phone repairs itself.
 */

const BEAT = 3000
const LOST_AFTER = 9000

export type Link = 'solo' | 'connecting' | 'waiting' | 'together'

export interface View {
  /** null until someone has set up the app. */
  session: Session | null
  room: RoomState
  link: Link
  /** A guest has nothing real to show until the host has answered once. */
  synced: boolean
}

const newId = () => Math.random().toString(36).slice(2, 10)
const snapshotOf = (room: RoomState): Snapshot => ({ room, epoch: newId(), rev: 0, acks: {} })

class RoomStore {
  private session: Session | null
  private snapshot: Snapshot
  private pending: { n: number; action: Action }[] = []
  private count = 0
  private readonly id = newId()
  private wire: Wire | null = null
  private wireReady = false
  private lastHeard = 0
  private beat = 0
  private hiddenAt = 0
  private savedLights = -1
  private view: View
  private readonly listeners = new Set<() => void>()

  constructor() {
    const saved = loadSaved()
    this.session = saved?.session ?? null
    this.snapshot = saved?.snapshot ?? snapshotOf(freshRoom(undefined, undefined, true, loadWorld()))
    this.view = this.makeView()
    this.connect()
    document.addEventListener('visibilitychange', this.onVisibility)
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }
  getView = () => this.view

  send = (action: Action) => {
    if (this.isGuest) {
      this.pending.push({ n: ++this.count, action })
      this.publish()
      this.sayHello()
    } else {
      this.commit(reduce(this.snapshot.room, action))
      this.sendState(null)
    }
  }

  playOnePhone(players: [string, string]) {
    this.start({ mode: 'one-phone' }, this.session?.mode === 'one-phone'
      ? { ...this.snapshot, room: { ...this.snapshot.room, players } }
      : snapshotOf(freshRoom(undefined, players, false, loadWorld())))
  }

  createRoom(name: string) {
    const code = randomCode()
    this.start({ mode: 'live', seat: 0, code }, snapshotOf(freshRoom(code, [name, 'Player 2'], true, loadWorld())))
  }

  joinRoom(code: string, name: string) {
    this.start({ mode: 'live', seat: 1, code }, { ...snapshotOf(freshRoom(code, ['Player 1', name], true, loadWorld())), epoch: '' })
    this.send({ type: 'name', side: 1, name })
    this.send({ type: 'bring-world', world: loadWorld() })
  }

  leave() {
    this.start(null, snapshotOf(freshRoom(undefined, undefined, true, loadWorld())))
  }

  private get isGuest() { return this.session?.mode === 'live' && this.session.seat === 1 }

  private start(session: Session | null, snapshot: Snapshot) {
    this.session = session
    this.snapshot = snapshot
    this.pending = []
    resetClock()
    this.connect()
    this.publish()
  }

  private connect() {
    this.wire?.close()
    clearInterval(this.beat)
    this.wire = null
    this.wireReady = false
    this.lastHeard = 0
    if (this.session?.mode !== 'live') return
    const wire: Wire = openWire(
      this.session.code,
      (message) => { if (this.wire === wire) this.receive(message) },
      () => {
        // A late callback from a line that was already replaced.
        if (this.wire !== wire) return
        this.wireReady = true
        if (this.isGuest) this.sayHello()
        else this.sendState(null)
        this.publish()
      },
    )
    this.wire = wire
    this.beat = window.setInterval(() => {
      if (this.isGuest) this.sayHello()
      if (this.makeLink() !== this.view.link) this.publish()
    }, BEAT)
  }

  /** Phones cut the connection while locked and don't always notice, so start a new one. */
  private onVisibility = () => {
    if (document.hidden) this.hiddenAt = Date.now()
    else if (this.wire && Date.now() - this.hiddenAt > 4000) {
      this.connect()
      this.publish()
    }
  }

  private sayHello() {
    const { epoch, rev } = this.snapshot
    this.wire?.send({ type: 'hello', from: this.id, epoch, rev, sentAt: Date.now(), pending: this.pending })
  }

  private sendState(to: string | null, extra?: { sentAt: number; upToDate: boolean }) {
    if (this.session?.mode !== 'live') return
    this.wire?.send({
      type: 'state',
      to,
      ack: to ? (this.snapshot.acks[to] ?? 0) : 0,
      snapshot: extra?.upToDate ? null : this.snapshot,
      sentAt: extra?.sentAt ?? null,
      hostTime: now(),
    })
  }

  private receive(m: Message) {
    if (m.type === 'hello' && !this.isGuest) {
      this.lastHeard = Date.now()
      let { room } = this.snapshot
      let ack = this.snapshot.acks[m.from] ?? 0
      const before = ack
      for (const { n, action } of m.pending) {
        if (n <= ack) continue
        room = reduce(room, action)
        ack = n
      }
      if (ack !== before) {
        // Only the latest few phones matter. Each reload counts as a new one.
        const recent = Object.entries(this.snapshot.acks).filter(([id]) => id !== m.from).slice(-4)
        this.commit(room, { ...Object.fromEntries(recent), [m.from]: ack })
      } else this.publish()
      this.sendState(m.from, { sentAt: m.sentAt, upToDate: m.epoch === this.snapshot.epoch && m.rev === this.snapshot.rev })
    }

    if (m.type === 'state' && this.isGuest && (m.to === null || m.to === this.id)) {
      this.lastHeard = Date.now()
      if (m.sentAt !== null) learnClock(m.sentAt, m.hostTime)
      const next = m.snapshot
      if (next && (next.epoch !== this.snapshot.epoch || next.rev >= this.snapshot.rev)) this.snapshot = next
      const acked = Math.max(m.ack, this.snapshot.acks[this.id] ?? 0)
      this.pending = this.pending.filter(({ n }) => n > acked)
      this.publish()
    }
  }

  private commit(room: RoomState, acks = this.snapshot.acks) {
    this.snapshot = { ...this.snapshot, room, acks, rev: this.snapshot.rev + 1 }
    this.publish()
  }

  private makeLink(): Link {
    if (this.session?.mode !== 'live') return 'solo'
    if (!this.wireReady) return 'connecting'
    return Date.now() - this.lastHeard < LOST_AFTER ? 'together' : 'waiting'
  }

  private makeView(): View {
    return {
      session: this.session,
      room: this.pending.reduce((room, { action }) => reduce(room, action), this.snapshot.room),
      link: this.makeLink(),
      synced: !this.isGuest || this.snapshot.epoch !== '',
    }
  }

  private publish() {
    this.view = this.makeView()
    if (this.session && this.view.synced && this.view.room.world.lights !== this.savedLights) {
      this.savedLights = this.view.room.world.lights
      saveWorld(this.view.room.world)
    }
    save(this.session && { session: this.session, snapshot: this.snapshot })
    this.listeners.forEach((listener) => listener())
  }
}

export const store = new RoomStore()

/** The seat this phone plays, or null when one phone plays for both. */
export const seatOf = (session: Session | null): Side | null => (session?.mode === 'live' ? session.seat : null)
