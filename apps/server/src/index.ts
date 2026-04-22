import http from 'node:http'
import express from 'express'
import { createRoom, getRoom } from './rooms.ts'
import { attachWebSocket } from './ws.ts'

const PORT = Number(process.env.PORT ?? 8080)

const app = express()
app.use(express.json())

// Permissive CORS for dev — tighten later.
app.use((_, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type')
  next()
})

app.get('/api/health', (_, res) => {
  res.json({ ok: true })
})

app.post('/api/rooms', (_, res) => {
  const room = createRoom()
  res.status(201).json(room)
})

app.get('/api/rooms/:id', (req, res) => {
  const room = getRoom(req.params.id)
  if (!room) return res.status(404).json({ error: 'not_found' })
  res.json(room)
})

const server = http.createServer(app)
attachWebSocket(server)

server.listen(PORT, () => {
  console.log(`[server] http + ws on :${PORT}`)
})
