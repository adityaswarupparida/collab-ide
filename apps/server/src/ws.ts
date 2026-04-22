import type { IncomingMessage, Server as HttpServer } from 'node:http'
import type { Socket } from 'node:net'
import { WebSocketServer } from 'ws'
// @ts-expect-error - no types published for this subpath
import { setupWSConnection } from 'y-websocket/bin/utils'
import { ensureRoom } from './rooms.ts'

export function attachWebSocket(httpServer: HttpServer) {
  const wss = new WebSocketServer({ noServer: true })

  wss.on('connection', (conn, req) => {
    // URL is /:roomId — y-websocket uses the pathname as the doc name
    const url = new URL(req.url ?? '/', 'http://localhost')
    const roomId = url.pathname.replace(/^\/+/, '')
    if (!roomId) {
      conn.close(1008, 'missing roomId')
      return
    }
    ensureRoom(roomId)
    setupWSConnection(conn, req, { docName: roomId, gc: true })
  })

  httpServer.on('upgrade', (req: IncomingMessage, socket: Socket, head) => {
    // Only handle WS upgrades under /ws/*. Leaves room for future HTTP upgrades.
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (!url.pathname.startsWith('/ws/')) {
      socket.destroy()
      return
    }
    // Strip the /ws prefix so setupWSConnection sees /:roomId
    req.url = url.pathname.slice('/ws'.length) + url.search
    wss.handleUpgrade(req, socket, head, (conn) => {
      wss.emit('connection', conn, req)
    })
  })
}
