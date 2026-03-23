# Tic-Tac-Toe Neón — Multijugador en tiempo real

Juego del gato multijugador con estética neón, construido con **Next.js**, **Express** y **Socket.IO** en un monorepo Turborepo.

---

## Características

- Partidas en tiempo real entre 2 jugadores mediante WebSockets
- Crear sala con código único de 6 caracteres
- Unirse a sala con el código compartido
- Detección de ganador con línea ganadora resaltada
- Detección de empate
- Marcador de victorias por sesión
- Votación de revancha (ambos jugadores deben aceptar)
- Notificación cuando el oponente abandona o se desconecta
- UI con tema neón rojo/azul

---

## Tecnologías

| Capa     | Tecnología                                        |
| -------- | ------------------------------------------------- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS v4 |
| Estado   | Zustand                                           |
| Backend  | Express 5, Socket.IO 4, TypeScript                |
| Monorepo | pnpm workspaces + Turborepo                       |

---

## Estructura del proyecto

```
tic_tac_toe/
├── apps/
│   ├── frontend/          # Next.js — interfaz del juego
│   │   ├── app/           # Rutas de Next.js
│   │   ├── components/
│   │   │   └── game/      # Lobby, WaitingRoom, GameBoard
│   │   ├── lib/
│   │   │   └── socket.ts  # Singleton de socket.io-client
│   │   └── store/
│   │       └── gameStore.ts  # Estado global + listeners de socket
│   └── backend/           # Express + Socket.IO
│       └── src/
│           ├── features/
│           │   ├── room/  # Crear, unirse y salir de salas
│           │   └── game/  # Lógica de jugadas, ganador, revancha
│           ├── types/     # Tipos compartidos y eventos de socket
│           └── config/
│               └── sockets.ts  # Inicialización de Socket.IO
├── turbo.json
└── package.json
```

---

## Instalación

```bash
git clone https://github.com/ctpablocesar/tic-tac-toe-realtime.git
cd tic-tac-toe-realtime
pnpm install
```

---

## Variables de entorno

Crea el archivo `apps/frontend/.env.local` (ya incluido) con:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

Para cambiar el puerto del backend, define la variable antes de arrancarlo:

```bash
PORT=3001 pnpm --filter backend dev
```

---

## Cómo ejecutar

### Opción A — Ambos servicios al mismo tiempo (recomendado)

```bash
pnpm dev
```

Turborepo arranca el backend y el frontend en paralelo.

### Opción B — Por separado

```bash
# Terminal 1 — Backend (puerto 3001)
pnpm --filter backend dev

# Terminal 2 — Frontend (puerto 3000)
pnpm --filter frontend dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador.

---

## Cómo jugar

1. **Jugador 1** abre la app, escribe su nombre y pulsa **Crear Sala**.  
   Se muestra un código de 6 caracteres (ej. `A3BZ9K`).

2. **Jugador 2** abre la app en otro navegador/dispositivo (o pestaña), escribe su nombre, pulsa **Unirse a Sala** e ingresa el código.

3. El juego comienza automáticamente.
   - Jugador 1 juega con ✕ y Jugador 2 con ○.
   - Se alternan los turnos; sólo el jugador activo puede mover.

4. El juego termina cuando hay **tres en línea** o el tablero se llena (**empate**).

5. Cualquiera de los dos puede proponer **Nueva Partida**. El juego reinicia cuando ambos aceptan.

---

## Scripts disponibles

| Comando                                    | Descripción                                   |
| ------------------------------------------ | --------------------------------------------- |
| `pnpm dev`                                 | Arranca frontend y backend en modo desarrollo |
| `pnpm build`                               | Compila ambas apps para producción            |
| `pnpm --filter backend dev`                | Sólo el servidor                              |
| `pnpm --filter frontend dev`               | Sólo el frontend                              |
| `pnpm --filter backend exec tsc --noEmit`  | Chequeo de tipos del backend                  |
| `pnpm --filter frontend exec tsc --noEmit` | Chequeo de tipos del frontend                 |
