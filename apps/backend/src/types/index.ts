export type Mark = 'X' | 'O'
export type CellValue = Mark | null
export type Board = CellValue[]

export type GameStatus = 'waiting' | 'playing' | 'finished'

export interface Player {
  id: string
  name: string
  mark: Mark
}

export interface GameState {
  board: Board
  currentTurn: Mark
  status: GameStatus
  winner: Mark | 'draw' | null
  winningLine: number[] | null
}

export interface Room {
  id: string
  players: Player[]
  game: GameState
  restartVotes: string[]
  createdAt: Date
}

// ─── Socket event payloads ────────────────────────────────────────────────────

/** Events emitted by the client */
export interface ClientToServerEvents {
  /** Create a new room */
  'room:create': (payload: { roomId: string; playerName: string }) => void
  /** Join an existing room by its ID */
  'room:join': (payload: { roomId: string; playerName: string }) => void
  /** Voluntarily leave the current room */
  'room:leave': (payload: { roomId: string }) => void
  /** Place a mark at a board position (0-8) */
  'game:move': (payload: { roomId: string; position: number }) => void
  /** Vote to restart the game after it finishes */
  'game:restart': (payload: { roomId: string }) => void
}

/** Events emitted by the server */
export interface ServerToClientEvents {
  // ── Room events ──────────────────────────────────────────────
  /** Room successfully created */
  'room:created': (payload: { room: RoomPayload }) => void
  /** Successfully joined a room */
  'room:joined': (payload: { room: RoomPayload; yourMark: Mark }) => void
  /** Room data changed (e.g. second player joined) */
  'room:updated': (payload: { room: RoomPayload }) => void
  /** A player voluntarily left or disconnected */
  'room:player_left': (payload: {
    playerId: string
    playerName: string
  }) => void
  /** Room-level error */
  'room:error': (payload: { message: string }) => void

  // ── Game events ──────────────────────────────────────────────
  /** Both players are connected – game begins */
  'game:started': (payload: { game: GameState; yourMark: Mark }) => void
  /** A move was applied to the board */
  'game:move_made': (payload: {
    game: GameState
    position: number
    byPlayerId: string
  }) => void
  /** Someone won */
  'game:winner': (payload: {
    game: GameState
    winnerMark: Mark
    winningLine: number[]
  }) => void
  /** Board is full and no winner */
  'game:draw': (payload: { game: GameState }) => void
  /** A player voted to restart; carries current vote count */
  'game:restart_vote': (payload: {
    playerId: string
    votesCount: number
    playersCount: number
  }) => void
  /** All players voted – game restarted */
  'game:restarted': (payload: { game: GameState }) => void
  /** Opponent disconnected mid-game */
  'game:player_disconnected': (payload: {
    playerId: string
    playerName: string
  }) => void
}

/**
 * A serialisable snapshot of a Room sent to clients.
 * Converts `Date` to ISO string and omits internal `restartVotes`.
 */
export type RoomPayload = Omit<Room, 'restartVotes' | 'createdAt'> & {
  createdAt: string
}
