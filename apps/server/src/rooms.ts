import { randomUUID } from 'node:crypto'

export type Room = {
  id: string
  createdAt: number
}

const rooms = new Map<string, Room>()

export function createRoom(): Room {
  const id = randomUUID().slice(0, 8)
  const room: Room = { id, createdAt: Date.now() }
  rooms.set(id, room)
  return room
}

export function getRoom(id: string): Room | undefined {
  return rooms.get(id)
}

export function ensureRoom(id: string): Room {
  const existing = rooms.get(id)
  if (existing) return existing
  const room: Room = { id, createdAt: Date.now() }
  rooms.set(id, room)
  return room
}
