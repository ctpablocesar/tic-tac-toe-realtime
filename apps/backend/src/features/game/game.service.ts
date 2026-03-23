import type { Mark, Room } from '../../types'
import { setRoom } from '../room/room.store'
import { checkWinner, isDraw } from './game.logic'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MoveResult {
  success: boolean
  error?: string
  winner?: { mark: Mark; line: number[] }
  draw?: boolean
}

// ─── Service functions ────────────────────────────────────────────────────────

/**
 * Validates and applies a move to the room's game state (mutates in place).
 * Persists the updated room to the store on success.
 */
export function applyMove(
  room: Room,
  socketId: string,
  position: number
): MoveResult {
  const { game, players } = room

  if (game.status !== 'playing') {
    return { success: false, error: 'Game is not in progress' }
  }

  const player = players.find((p) => p.id === socketId)
  if (!player) {
    return { success: false, error: 'You are not in this room' }
  }

  if (player.mark !== game.currentTurn) {
    return { success: false, error: 'Not your turn' }
  }

  if (position < 0 || position > 8 || !Number.isInteger(position)) {
    return { success: false, error: 'Invalid board position' }
  }

  if (game.board[position] !== null) {
    return { success: false, error: 'Cell is already occupied' }
  }

  // Apply the move
  game.board[position] = player.mark

  // Check for a winner
  const winResult = checkWinner(game.board)
  if (winResult) {
    game.winner = winResult.winner
    game.winningLine = winResult.line
    game.status = 'finished'
    setRoom(room)
    return {
      success: true,
      winner: { mark: winResult.winner, line: winResult.line }
    }
  }

  // Check for a draw
  if (isDraw(game.board)) {
    game.winner = 'draw'
    game.status = 'finished'
    setRoom(room)
    return { success: true, draw: true }
  }

  // Advance turn
  game.currentTurn = game.currentTurn === 'X' ? 'O' : 'X'
  setRoom(room)
  return { success: true }
}
