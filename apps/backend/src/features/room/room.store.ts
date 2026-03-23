import type { Room } from '../../types'

const rooms = new Map<string, Room>()

export const getRoom = (roomId: string): Room | undefined => rooms.get(roomId)

export const setRoom = (room: Room): void => {
  rooms.set(room.id, room)
}

export const deleteRoom = (roomId: string): void => {
  rooms.delete(roomId)
}

export const getRooms = (): Map<string, Room> => rooms
