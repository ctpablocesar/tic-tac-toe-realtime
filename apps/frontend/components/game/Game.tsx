'use client'

import { useGameStore } from '@/store/gameStore'
import { GameBoard } from './GameBoard'
import { Lobby } from './Lobby'
import { WaitingRoom } from './WaitingRoom'

export function Game() {
  const { roomCode, gameStarted } = useGameStore()

  if (!roomCode) {
    return <Lobby />
  }

  if (!gameStarted) {
    return <WaitingRoom />
  }

  return <GameBoard />
}
