'use client'

import { useGameStore } from '@/store/gameStore'
import { LogIn, Plus, Users } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import BackgroundDesign from '../ui/BackgroundDesign'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

export function Lobby() {
  const [mode, setMode] = useState<'select' | 'create' | 'join'>('select')
  const [name, setName] = useState('')
  const [roomInput, setRoomInput] = useState('')

  const { createRoom, joinRoom, error, clearError } = useGameStore()

  const handleCreateRoom = () => {
    if (!name.trim()) return
    createRoom(name)
  }

  const handleJoinRoom = () => {
    if (!name.trim() || !roomInput.trim()) return
    joinRoom(roomInput, name)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <BackgroundDesign />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <Image
          src="/logo.png"
          alt="Tic-Tac-Toe Logo"
          width={300}
          height={300}
          className="mx-auto"
        />
        {/* <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold tracking-wider mb-2">
            <span className="neon-text-red">TIC</span>
            <span className="text-foreground mx-2">-</span>
            <span className="neon-text-blue">TAC</span>
            <span className="text-foreground mx-2">-</span>
            <span className="neon-text-red">TOE</span>
          </h1>
        </div> */}

        {mode === 'select' && (
          // Selection buttons
          <div className="space-y-4">
            <button
              onClick={() => setMode('create')}
              className="w-full p-6 rounded-xl border-2 border-red-400 bg-background/50 backdrop-blur-sm hover:bg-red-400/10 transition-all duration-300 group neon-border-red"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-red-400/20 group-hover:bg-red-400/30 transition-colors">
                  <Plus className="w-6 h-6 text-red-400" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-semibold text-red-400">
                    Crear Sala
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Crea una nueva partida y comparte el código
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setMode('join')}
              className="w-full p-6 rounded-xl border-2 border-light-blue bg-background/50 backdrop-blur-sm hover:bg-light-blue/10 transition-all duration-300 group neon-border-blue"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-light-blue/20 group-hover:bg-light-blue/30 transition-colors">
                  <LogIn className="w-6 h-6 text-light-blue" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-semibold text-light-blue">
                    Unirse a Sala
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Ingresa un código para unirte a una partida
                  </p>
                </div>
              </div>
            </button>
          </div>
        )}

        {mode === 'create' && (
          // Create Room Card
          <div className="space-y-6 p-6 rounded-xl border-2 border-red-400 bg-background/50 backdrop-blur-sm neon-border-red">
            <div className="flex items-center gap-3 mb-4">
              <Users className="w-6 h-6 text-red-400" />
              <h2 className="text-2xl font-bold text-red-400">Crear Sala</h2>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground uppercase tracking-wider">
                Tu Nombre
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ingresa tu nombre"
                className="bg-background/50 border-red-400/50 focus:border-red-400 text-foreground placeholder:text-muted-foreground p-3 rounded-xl"
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setMode('select')
                  clearError()
                }}
                className="flex-1 border-muted-foreground/30 text-muted-foreground hover:bg-muted/20 hover:text-foreground"
              >
                Volver
              </Button>
              <Button
                onClick={handleCreateRoom}
                disabled={!name.trim()}
                className="flex-1 bg-red-400 hover:bg-red-400/80 text-white neon-box-red"
              >
                Crear Sala
              </Button>
            </div>

            {error && (
              <p className="text-sm text-center text-red-400 bg-red-400/10 border border-red-400/30 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
          </div>
        )}

        {mode === 'join' && (
          // Join Room Card
          <div className="space-y-6 p-6 rounded-xl border-2 border-light-blue bg-background/50 backdrop-blur-sm neon-border-blue">
            <div className="flex items-center gap-3 mb-4">
              <LogIn className="w-6 h-6 text-light-blue" />
              <h2 className="text-2xl font-bold text-light-blue">
                Unirse a Sala
              </h2>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground uppercase tracking-wider">
                Tu Nombre
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ingresa tu nombre"
                className="bg-background/50 border-light-blue/50 focus:border-light-blue text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground uppercase tracking-wider">
                Código de Sala
              </label>
              <Input
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                placeholder="Ej: ABC123"
                maxLength={6}
                className="bg-background/50 border-light-blue/50 focus:border-light-blue text-foreground placeholder:text-muted-foreground 
                           text-center text-2xl tracking-[0.5em] font-mono uppercase"
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setMode('select')
                  clearError()
                }}
                className="flex-1 border-muted-foreground/30 text-muted-foreground hover:bg-muted/20 hover:text-foreground"
              >
                Volver
              </Button>
              <Button
                onClick={handleJoinRoom}
                disabled={!name.trim() || !roomInput.trim()}
                className="flex-1 bg-light-blue hover:bg-light-blue/80 text-background font-semibold neon-box-blue"
              >
                Unirse
              </Button>
            </div>

            {error && (
              <p className="text-sm text-center text-light-blue bg-lightext-light-blue/10 border border-lightext-light-blue/30 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
