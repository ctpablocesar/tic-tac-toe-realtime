import type { Server as HttpServer } from 'http'
import { Server } from 'socket.io'
import { registerGameEvents } from '../features/game/game.events'
import { registerRoomEvents } from '../features/room/room.events'
import type { ClientToServerEvents, ServerToClientEvents } from '../types'

export function initSocketIO(
  httpServer: HttpServer
): Server<ClientToServerEvents, ServerToClientEvents> {
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(
    httpServer,
    {
      cors: {
        origin: process.env.CLIENT_URL ?? 'http://localhost:3000',
        methods: ['GET', 'POST']
      }
    }
  )

  io.on('connection', (socket) => {
    console.log(`[Socket] Connected:    ${socket.id}`)

    registerRoomEvents(io, socket)
    registerGameEvents(io, socket)

    socket.on('disconnect', (reason) => {
      console.log(`[Socket] Disconnected: ${socket.id} – ${reason}`)
    })
  })

  return io
}
