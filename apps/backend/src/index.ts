import express from 'express'
import { createServer } from 'http'
import { initSocketIO } from './config/sockets'

const app = express()
const httpServer = createServer(app)

app.use(express.json())

// Simple health-check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

const PORT = Number(process.env.PORT ?? 3001)

initSocketIO(httpServer)

httpServer.listen(PORT, () => {
  console.log(`[Server] Listening on http://localhost:${PORT}`)
})
