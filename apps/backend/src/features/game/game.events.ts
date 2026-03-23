import type { Server, Socket } from 'socket.io'
import type {
  ClientToServerEvents,
  Mark,
  ServerToClientEvents
} from '../../types'
import { resetRoomGame } from '../room/room.service'
import { getRoom, setRoom } from '../room/room.store'
import { applyMove } from './game.service'

type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents>
type AppServer = Server<ClientToServerEvents, ServerToClientEvents>

// ─── Event handlers ───────────────────────────────────────────────────────────

export function registerGameEvents(io: AppServer, socket: AppSocket): void {
  // ── game:move ────────────────────────────────────────────────────────────
  socket.on('game:move', ({ roomId, position }) => {
    const room = getRoom(roomId?.toUpperCase?.() ?? '')
    if (!room) {
      socket.emit('room:error', { message: 'Room not found' })
      return
    }

    const result = applyMove(room, socket.id, position)

    if (!result.success) {
      socket.emit('room:error', { message: result.error! })
      return
    }

    // Broadcast the updated board to everyone in the room
    io.to(roomId).emit('game:move_made', {
      game: room.game,
      position,
      byPlayerId: socket.id
    })

    if (result.winner) {
      io.to(roomId).emit('game:winner', {
        game: room.game,
        winnerMark: result.winner.mark as Mark,
        winningLine: result.winner.line
      })
      console.log(`[Game] Room ${roomId} – winner: ${result.winner.mark}`)
      return
    }

    if (result.draw) {
      io.to(roomId).emit('game:draw', { game: room.game })
      console.log(`[Game] Room ${roomId} – draw`)
    }
  })

  // ── game:restart ─────────────────────────────────────────────────────────
  socket.on('game:restart', ({ roomId }) => {
    const normalizedId = roomId?.toUpperCase?.() ?? ''
    const room = getRoom(normalizedId)

    if (!room) {
      socket.emit('room:error', { message: 'Room not found' })
      return
    }

    if (room.game.status !== 'finished') {
      socket.emit('room:error', { message: 'Game is not finished yet' })
      return
    }

    const isInRoom = room.players.some((p) => p.id === socket.id)
    if (!isInRoom) {
      socket.emit('room:error', { message: 'You are not in this room' })
      return
    }

    // Deduplicate votes
    if (room.restartVotes.includes(socket.id)) return
    room.restartVotes.push(socket.id)
    setRoom(room)

    io.to(normalizedId).emit('game:restart_vote', {
      playerId: socket.id,
      votesCount: room.restartVotes.length,
      playersCount: room.players.length
    })

    // Both players agreed → reset and notify
    if (room.restartVotes.length >= room.players.length) {
      resetRoomGame(room)

      // Notify each player with their (unchanged) mark
      for (const player of room.players) {
        io.to(player.id).emit('game:restarted', { game: room.game })
      }

      console.log(`[Game] Room ${normalizedId} – rematch started`)
    }
  })
}
