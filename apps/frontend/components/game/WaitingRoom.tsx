'use client'

import { useGameStore } from '@/store/gameStore'
import { Check, Copy, Loader2, Users } from 'lucide-react'
import { useState } from 'react'
import BackgroundDesign from '../ui/BackgroundDesign'
import { Button } from '../ui/Button'

export function WaitingRoom() {
  const [copied, setCopied] = useState(false)
  const { roomCode, playerName, resetAll } = useGameStore()

  const handleCopyCode = async () => {
    if (roomCode) {
      await navigator.clipboard.writeText(roomCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <BackgroundDesign />

      <div className="relative z-10 w-full max-w-md">
        <div className="p-8 rounded-2xl border-2 border-red-400 bg-background/50 backdrop-blur-sm neon-border-red">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Users className="w-8 h-8 text-red-400" />
            <h2 className="text-2xl font-bold text-red-400">Sala Creada</h2>
          </div>

          <div className="text-center mb-8">
            <p className="text-muted-foreground mb-2">
              Comparte este código con tu oponente:
            </p>
            <div className="flex items-center justify-center gap-3">
              <div className="px-6 py-4 rounded-xl bg-muted/30 border border-red-400/30">
                <span className="font-mono text-4xl tracking-[0.3em] text-red-400 neon-text-red">
                  {roomCode}
                </span>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopyCode}
                className="h-14 w-14 border-red-400/50 hover:bg-red-400/10"
              >
                {copied ? (
                  <Check className="w-6 h-6 text-green-500" />
                ) : (
                  <Copy className="w-6 h-6 text-red-400" />
                )}
              </Button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 py-6 border-t border-border/30">
            <div className="flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-light-blue animate-spin" />
              <p className="text-muted-foreground">
                Esperando a que se una un jugador...
              </p>
            </div>

            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/20">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm text-muted-foreground">
                {playerName}
              </span>
              <span className="text-xs text-red-400 font-medium">(X)</span>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={resetAll}
            className="w-full mt-4 border-muted-foreground/30 text-muted-foreground hover:bg-muted/20 hover:text-foreground"
          >
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  )
}
