'use client'

import { useGameStore } from '@/store/gameStore'
import { Check, Copy, LogOut, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import BackgroundDesign from '../ui/BackgroundDesign'
import { Button } from '../ui/Button'

function Cell({ index }: { index: number }) {
  const { board, makeMove, currentTurn, playerSymbol, winner, winningLine } =
    useGameStore()
  const value = board[index]

  const isWinningCell = winningLine?.includes(index) ?? false
  const isMyTurn = currentTurn === playerSymbol && !winner
  const canClick = !value && isMyTurn

  return (
    <button
      onClick={() => makeMove(index)}
      disabled={!canClick}
      className={`
        aspect-square flex items-center justify-center text-6xl md:text-7xl font-bold
        border-2 rounded-lg transition-all duration-300
        ${!value && isMyTurn ? 'hover:bg-muted/20 cursor-pointer' : 'cursor-default'}
        ${isWinningCell ? 'scale-105' : ''}
        ${
          value === 'X'
            ? `border-red-400 neon-border-red text-red-400 ${isWinningCell ? 'bg-red-400/20' : ''}`
            : value === 'O'
              ? `border-lighto-light-blue neon-border-blue text-lighto-light-blue ${isWinningCell ? 'bg-lighto-light-blue/20' : ''}`
              : 'border-border/50'
        }
        ${!value && isMyTurn && playerSymbol === 'X' ? 'hover:border-red-400/50' : ''}
        ${!value && isMyTurn && playerSymbol === 'O' ? 'hover:border-lighto-light-blue/50' : ''}
      `}
    >
      {value && (
        <span className={value === 'X' ? 'neon-text-red' : 'neon-text-blue'}>
          {value}
        </span>
      )}
    </button>
  )
}

function ScoreCard({
  name,
  wins,
  symbol,
  isCurrentTurn,
  isYou
}: {
  name: string
  wins: number
  symbol: 'X' | 'O'
  isCurrentTurn: boolean
  isYou: boolean
}) {
  const color = symbol === 'X' ? '#ff3b5c' : '#00d4ff'
  const borderClass = symbol === 'X' ? 'neon-border-red' : 'neon-border-blue'
  const pulseClass = symbol === 'X' ? 'animate-pulse-red' : 'animate-pulse-blue'

  return (
    <div
      className={`
        p-4 rounded-xl border-2 bg-background/50 backdrop-blur-sm transition-all duration-300
        ${isCurrentTurn ? `${borderClass} ${pulseClass}` : 'border-border/30'}
      `}
      style={{ borderColor: isCurrentTurn ? color : undefined }}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl font-bold ${symbol === 'X' ? 'bg-red-400/20 text-red-400' : 'bg-light-blue/20 text-light-blue'}`}
        >
          {symbol}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted-foreground truncate">
            {isYou ? `${name} (Tú)` : name}
          </p>
          <p className="text-2xl font-bold" style={{ color }}>
            {wins}
          </p>
        </div>
      </div>
      {isCurrentTurn && (
        <p
          className="text-xs text-center mt-2 uppercase tracking-wider"
          style={{ color }}
        >
          Su turno
        </p>
      )}
    </div>
  )
}

export function GameBoard() {
  const [copied, setCopied] = useState(false)
  const {
    roomCode,
    playerName,
    playerSymbol,
    opponentName,
    currentTurn,
    winner,
    myWins,
    opponentWins,
    opponentLeft,
    restartVotes,
    iVotedRestart,
    requestRestart,
    resetAll,
    error,
    clearError
  } = useGameStore()

  const handleCopyCode = async () => {
    if (roomCode) {
      await navigator.clipboard.writeText(roomCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const getStatusMessage = () => {
    if (winner === 'draw') {
      return { text: '¡Empate!', color: 'text-foreground' }
    }
    if (winner) {
      const isWinner = winner === playerSymbol
      return {
        text: isWinner ? '¡Ganaste!' : '¡Perdiste!',
        color: isWinner
          ? 'text-red-400 neon-text-red'
          : 'text-lighto-light-blue neon-text-blue'
      }
    }
    const isMyTurn = currentTurn === playerSymbol
    return {
      text: isMyTurn ? 'Tu turno' : 'Turno del oponente',
      color: isMyTurn
        ? playerSymbol === 'X'
          ? 'text-red-400'
          : 'text-lighto-light-blue'
        : 'text-muted-foreground'
    }
  }

  const status = getStatusMessage()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <BackgroundDesign />

      <div className="relative z-10 w-full max-w-lg">
        {/* Room code header */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="px-4 py-2 rounded-lg bg-muted/30 border border-border/50">
            <span className="text-muted-foreground text-sm mr-2">Sala:</span>
            <span className="font-mono text-lg tracking-wider text-foreground">
              {roomCode}
            </span>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={handleCopyCode}
            className="border-border/50 hover:bg-muted/20"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Error banner */}
        {(opponentLeft || error) && (
          <div className="mb-4 px-4 py-3 rounded-xl border border-yellow-400/40 bg-yellow-400/10 text-yellow-300 text-sm text-center">
            {opponentLeft ? 'El oponente ha abandonado la partida' : error}
            {error && !opponentLeft && (
              <button onClick={clearError} className="ml-2 underline text-xs">
                Cerrar
              </button>
            )}
          </div>
        )}

        {/* Score cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <ScoreCard
            name={playerSymbol === 'X' ? playerName : opponentName}
            wins={playerSymbol === 'X' ? myWins : opponentWins}
            symbol="X"
            isCurrentTurn={currentTurn === 'X'}
            isYou={playerSymbol === 'X'}
          />
          <ScoreCard
            name={playerSymbol === 'O' ? playerName : opponentName}
            wins={playerSymbol === 'O' ? myWins : opponentWins}
            symbol="O"
            isCurrentTurn={currentTurn === 'O'}
            isYou={playerSymbol === 'O'}
          />
        </div>

        {/* Game status */}
        <div className="text-center mb-6">
          <p className={`text-2xl font-bold ${status.color}`}>{status.text}</p>
        </div>

        {/* Game board */}
        <div className="grid grid-cols-3 gap-3 mb-8 p-4 rounded-2xl bg-card/30 backdrop-blur-sm border border-border/30">
          {Array.from({ length: 9 }).map((_, i) => (
            <Cell key={i} index={i} />
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={resetAll}
            className="flex-1 border-muted-foreground/30 text-muted-foreground hover:bg-muted/20 hover:text-foreground"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Salir
          </Button>
          {winner && (
            <Button
              onClick={requestRestart}
              disabled={iVotedRestart}
              className={`flex-1 ${playerSymbol === 'X' ? 'neon-border-red' : 'neon-border-blue bg-light-blue hover:bg-light-blue/90'} hover:opacity-90 text-white font-semibold disabled:opacity-60`}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              {iVotedRestart && restartVotes
                ? `Esperando... (${restartVotes.count}/${restartVotes.total})`
                : restartVotes
                  ? `Oponente quiere revancha (${restartVotes.count}/${restartVotes.total})`
                  : 'Nueva Partida'}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
