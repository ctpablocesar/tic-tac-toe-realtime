import type { Board, Mark } from '../../types'

// ─── Winning combinations ─────────────────────────────────────────────────────

const WINNING_LINES: [number, number, number][] = [
  [0, 1, 2], // top row
  [3, 4, 5], // middle row
  [6, 7, 8], // bottom row
  [0, 3, 6], // left column
  [1, 4, 7], // centre column
  [2, 5, 8], // right column
  [0, 4, 8], // diagonal ↘
  [2, 4, 6] // diagonal ↙
]

// ─── Pure functions ───────────────────────────────────────────────────────────

/** Returns the winner and the winning line indices, or `null` if no winner yet. */
export function checkWinner(
  board: Board
): { winner: Mark; line: number[] } | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as Mark, line }
    }
  }
  return null
}

/** Returns `true` when every cell is filled and there is no winner. */
export function isDraw(board: Board): boolean {
  return board.every((cell) => cell !== null) && checkWinner(board) === null
}

/** Creates a blank 9-cell board. */
export function createEmptyBoard(): Board {
  return Array(9).fill(null) as Board
}
