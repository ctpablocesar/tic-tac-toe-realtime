import type { GameState, Mark, Player, Room, RoomPayload } from '../../types'
import { createEmptyBoard } from '../game/game.logic'
import { deleteRoom, getRoom, getRooms, setRoom } from './room.store'

/** Strips internal-only fields before sending to the client. */
export function toRoomPayload(room: Room): RoomPayload {
  return {
    id: room.id,
    players: room.players,
    game: room.game,
    createdAt: room.createdAt.toISOString()
  }
}

function createInitialGame(status: GameState['status'] = 'waiting'): GameState {
  return {
    board: createEmptyBoard(),
    currentTurn: 'X',
    status,
    winner: null,
    winningLine: null
  }
}

// ─── Service functions ────────────────────────────────────────────────────────

/** Creates a new room with the given player as host (mark X). */
export function createRoom(
  socketId: string,
  playerName: string,
  roomId: string
): Room {
  const host: Player = { id: socketId, name: playerName, mark: 'X' }

  const room: Room = {
    id: roomId,
    players: [host],
    game: createInitialGame('waiting'),
    restartVotes: [],
    createdAt: new Date()
  }

  setRoom(room)
  return room
}

type JoinRoomResult = { ok: true; room: Room } | { ok: false; error: string }

/** Adds a second player to an existing room and starts the game. */
export function joinRoom(
  roomId: string,
  socketId: string,
  playerName: string
): JoinRoomResult {
  const room = getRoom(roomId)

  if (!room) return { ok: false, error: 'Room not found' }
  if (room.players.length >= 2) return { ok: false, error: 'Room is full' }
  if (room.players.some((p) => p.id === socketId))
    return { ok: false, error: 'Already in this room' }

  const guest: Player = { id: socketId, name: playerName, mark: 'O' }
  room.players.push(guest)
  room.game.status = 'playing'

  setRoom(room)
  return { ok: true, room }
}

type LeaveRoomResult = { room: Room | null; player: Player | null }

/**
 * Removes a player from a room.
 * Deletes the room entirely when it becomes empty.
 * Resets game to 'waiting' if the game was in progress.
 */
export function leaveRoom(roomId: string, socketId: string): LeaveRoomResult {
  const room = getRoom(roomId)
  if (!room) return { room: null, player: null }

  const playerIndex = room.players.findIndex((p) => p.id === socketId)
  if (playerIndex === -1) return { room: null, player: null }

  const [player] = room.players.splice(playerIndex, 1)

  if (room.players.length === 0) {
    deleteRoom(roomId)
    return { room: null, player }
  }

  // If game was running, mark it as finished (opponent left)
  if (room.game.status === 'playing') {
    room.game.status = 'finished'
  }

  // Clear pending restart votes
  room.restartVotes = []

  setRoom(room)
  return { room, player }
}

/** Resets game state for a rematch, keeping both players. */
export function resetRoomGame(room: Room): void {
  room.game = createInitialGame('playing')
  room.restartVotes = []
  setRoom(room)
}

/** Returns the first room that contains a socket with the given ID. */
export function findRoomByPlayerId(socketId: string): Room | undefined {
  for (const room of getRooms().values()) {
    if (room.players.some((p) => p.id === socketId)) {
      return room
    }
  }
  return undefined
}

/** Returns the mark assigned to a player in a room. */
export function getPlayerMark(room: Room, socketId: string): Mark | undefined {
  return room.players.find((p) => p.id === socketId)?.mark
}
