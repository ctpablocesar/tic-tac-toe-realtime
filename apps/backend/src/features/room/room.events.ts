import type { Server, Socket } from 'socket.io'
import type { ClientToServerEvents, ServerToClientEvents } from '../../types'
import {
  createRoom,
  findRoomByPlayerId,
  getPlayerMark,
  joinRoom,
  leaveRoom,
  toRoomPayload
} from './room.service'
import { getRoom } from './room.store'

type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents>
type AppServer = Server<ClientToServerEvents, ServerToClientEvents>

// ─── Helpers ──────────────────────────────────────────────────────────────────

function handlePlayerLeave(
  io: AppServer,
  socket: AppSocket,
  roomId: string
): void {
  const { room, player } = leaveRoom(roomId, socket.id)

  // Detach the socket from the Socket.IO room channel
  socket.leave(roomId)

  if (!player) return

  if (!room) {
    // Room was deleted (no remaining players) – nothing to broadcast
    return
  }

  // Notify remaining player(s)
  io.to(roomId).emit('room:player_left', {
    playerId: player.id,
    playerName: player.name
  })

  io.to(roomId).emit('game:player_disconnected', {
    playerId: player.id,
    playerName: player.name
  })
}

// ─── Event handlers ───────────────────────────────────────────────────────────

export function registerRoomEvents(io: AppServer, socket: AppSocket): void {
  // ── room:create ──────────────────────────────────────────────────────────
  socket.on('room:create', ({ roomId, playerName }) => {
    if (!playerName?.trim()) {
      socket.emit('room:error', { message: 'Player name is required' })
      return
    }
    if (!roomId?.trim()) {
      socket.emit('room:error', { message: 'Room ID is required' })
      return
    }

    const normalizedId = roomId.trim().toUpperCase()

    if (getRoom(normalizedId)) {
      socket.emit('room:error', { message: 'Room ID already in use' })
      return
    }

    const room = createRoom(socket.id, playerName.trim(), normalizedId)
    socket.join(room.id)

    socket.emit('room:created', { room: toRoomPayload(room) })
    console.log(`[Room] ${playerName} created room ${room.id}`)
  })

  // ── room:join ────────────────────────────────────────────────────────────
  socket.on('room:join', ({ roomId, playerName }) => {
    if (!playerName?.trim()) {
      socket.emit('room:error', { message: 'Player name is required' })
      return
    }
    if (!roomId?.trim()) {
      socket.emit('room:error', { message: 'Room ID is required' })
      return
    }

    const normalizedId = roomId.trim().toUpperCase()
    const result = joinRoom(normalizedId, socket.id, playerName.trim())

    if (!result.ok) {
      socket.emit('room:error', { message: result.error })
      return
    }

    const room = result.room
    socket.join(room.id)

    const yourMark = getPlayerMark(room, socket.id)!
    socket.emit('room:joined', { room: toRoomPayload(room), yourMark })

    // Notify the host that a second player joined
    socket.to(room.id).emit('room:updated', { room: toRoomPayload(room) })

    // Notify each player individually with their assigned mark
    for (const player of room.players) {
      io.to(player.id).emit('game:started', {
        game: room.game,
        yourMark: player.mark
      })
    }

    console.log(`[Room] ${playerName} joined room ${room.id} as ${yourMark}`)
  })

  // ── room:leave ───────────────────────────────────────────────────────────
  socket.on('room:leave', ({ roomId }) => {
    if (!roomId?.trim()) return
    handlePlayerLeave(io, socket, roomId.trim().toUpperCase())
    console.log(`[Room] Socket ${socket.id} left room ${roomId}`)
  })

  // ── disconnect ───────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    const room = findRoomByPlayerId(socket.id)
    if (room) {
      handlePlayerLeave(io, socket, room.id)
    }
  })
}
