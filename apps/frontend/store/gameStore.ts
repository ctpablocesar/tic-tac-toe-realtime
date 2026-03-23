import { connectSocket, getSocket } from '@/lib/socket'
import { create } from 'zustand'

export type Player = 'X' | 'O' | null
export type Board = Player[]

interface GameState {
  // Connection
  connected: boolean
  error: string | null

  // Room
  roomCode: string | null
  playerName: string
  playerSymbol: Player
  isHost: boolean
  opponentName: string
  gameStarted: boolean
  opponentLeft: boolean

  // Game
  board: Board
  currentTurn: Player
  winner: Player | 'draw' | null
  winningLine: number[] | null
  myWins: number
  opponentWins: number
  restartVotes: { count: number; total: number } | null
  iVotedRestart: boolean

  // Actions
  createRoom: (playerName: string) => void
  joinRoom: (roomId: string, playerName: string) => void
  makeMove: (index: number) => void
  requestRestart: () => void
  resetAll: () => void
  clearError: () => void
}

const initialState = {
  connected: false,
  error: null as string | null,
  roomCode: null as string | null,
  playerName: '',
  playerSymbol: null as Player,
  isHost: false,
  opponentName: '',
  gameStarted: false,
  opponentLeft: false,
  board: Array(9).fill(null) as Board,
  currentTurn: 'X' as Player,
  winner: null as Player | 'draw' | null,
  winningLine: null as number[] | null,
  myWins: 0,
  opponentWins: 0,
  restartVotes: null as { count: number; total: number } | null,
  iVotedRestart: false
}

const generateRoomCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  return Array.from({ length: 6 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join('')
}

let listenersRegistered = false

function initListeners(): void {
  if (listenersRegistered) return
  listenersRegistered = true

  const socket = getSocket()

  socket.on('connect', () => useGameStore.setState({ connected: true }))
  socket.on('disconnect', () => useGameStore.setState({ connected: false }))

  // Room

  socket.on(
    'room:created',
    ({
      room
    }: {
      room: { id: string; players: { mark: string; name: string }[] }
    }) => {
      useGameStore.setState({
        roomCode: room.id,
        playerSymbol: 'X',
        isHost: true,
        opponentName: 'Esperando...',
        error: null
      })
    }
  )

  socket.on(
    'room:joined',
    ({
      room,
      yourMark
    }: {
      room: { id: string; players: { mark: string; name: string }[] }
      yourMark: Player
    }) => {
      const opponent = room.players.find((p) => p.mark !== yourMark)
      useGameStore.setState({
        roomCode: room.id,
        playerSymbol: yourMark,
        isHost: false,
        opponentName: opponent?.name ?? '',
        error: null
      })
    }
  )

  socket.on(
    'room:updated',
    ({ room }: { room: { players: { mark: string; name: string }[] } }) => {
      const { playerSymbol } = useGameStore.getState()
      const opponent = room.players.find((p) => p.mark !== playerSymbol)
      if (opponent) useGameStore.setState({ opponentName: opponent.name })
    }
  )

  socket.on('room:player_left', () => {
    useGameStore.setState({ opponentLeft: true })
  })

  socket.on('room:error', ({ message }: { message: string }) => {
    useGameStore.setState({ error: message })
  })

  // Game

  socket.on(
    'game:started',
    ({
      game,
      yourMark
    }: {
      game: { board: Board; currentTurn: Player }
      yourMark: Player
    }) => {
      useGameStore.setState({
        gameStarted: true,
        playerSymbol: yourMark,
        board: game.board,
        currentTurn: game.currentTurn,
        winner: null,
        winningLine: null,
        opponentLeft: false,
        restartVotes: null,
        iVotedRestart: false
      })
    }
  )

  socket.on(
    'game:move_made',
    ({ game }: { game: { board: Board; currentTurn: Player } }) => {
      useGameStore.setState({
        board: game.board,
        currentTurn: game.currentTurn
      })
    }
  )

  socket.on(
    'game:winner',
    ({
      game,
      winnerMark,
      winningLine
    }: {
      game: { board: Board }
      winnerMark: Player
      winningLine: number[]
    }) => {
      const { playerSymbol, myWins, opponentWins } = useGameStore.getState()
      useGameStore.setState({
        board: game.board,
        winner: winnerMark,
        winningLine,
        myWins: winnerMark === playerSymbol ? myWins + 1 : myWins,
        opponentWins:
          winnerMark !== playerSymbol ? opponentWins + 1 : opponentWins
      })
    }
  )

  socket.on('game:draw', ({ game }: { game: { board: Board } }) => {
    useGameStore.setState({ board: game.board, winner: 'draw' })
  })

  socket.on(
    'game:restart_vote',
    ({
      votesCount,
      playersCount
    }: {
      votesCount: number
      playersCount: number
    }) => {
      useGameStore.setState({
        restartVotes: { count: votesCount, total: playersCount }
      })
    }
  )

  socket.on(
    'game:restarted',
    ({ game }: { game: { board: Board; currentTurn: Player } }) => {
      useGameStore.setState({
        board: game.board,
        currentTurn: game.currentTurn,
        winner: null,
        winningLine: null,
        restartVotes: null,
        iVotedRestart: false
      })
    }
  )

  socket.on(
    'game:player_disconnected',
    ({ playerName }: { playerName: string }) => {
      useGameStore.setState({
        opponentLeft: true,
        error: `${playerName} se ha desconectado`
      })
    }
  )
}

// Store

export const useGameStore = create<GameState>((set, get) => ({
  ...initialState,

  createRoom: (playerName: string) => {
    const socket = connectSocket()
    initListeners()
    const roomId = generateRoomCode()
    set({ playerName: playerName.trim(), error: null })
    socket.emit('room:create', { roomId, playerName: playerName.trim() })
  },

  joinRoom: (roomId: string, playerName: string) => {
    const socket = connectSocket()
    initListeners()
    set({ playerName: playerName.trim(), error: null })
    socket.emit('room:join', {
      roomId: roomId.trim().toUpperCase(),
      playerName: playerName.trim()
    })
  },

  makeMove: (index: number) => {
    const { roomCode, board, currentTurn, playerSymbol, winner } = get()
    if (!roomCode || board[index] || winner || currentTurn !== playerSymbol)
      return
    getSocket().emit('game:move', { roomId: roomCode, position: index })
  },

  requestRestart: () => {
    const { roomCode } = get()
    if (!roomCode) return
    set({ iVotedRestart: true })
    getSocket().emit('game:restart', { roomId: roomCode })
  },

  resetAll: () => {
    const { roomCode } = get()
    const socket = getSocket()
    if (roomCode && socket.connected) {
      socket.emit('room:leave', { roomId: roomCode })
    }
    set({ ...initialState })
  },

  clearError: () => set({ error: null })
}))

export { generateRoomCode }
