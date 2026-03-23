import { io, type Socket } from 'socket.io-client'

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:3001'

let socket: Socket | null = null

/** Returns the Socket.io singleton */
export function getSocket(): Socket {
  if (typeof window === 'undefined') {
    throw new Error('Socket can only be used in a browser environment')
  }
  if (!socket) {
    socket = io(BACKEND_URL, { autoConnect: false })
  }
  return socket
}

/** Connects and returns the socket. */
export function connectSocket(): Socket {
  const s = getSocket()
  if (!s.connected) s.connect()
  return s
}
