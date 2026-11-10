import http from 'http'
import { Server as SocketIOServer } from 'socket.io'
import app from './app.js'
import { setSocketIO } from './services/aiEngine.js'

const PORT = process.env.PORT || 5000

const server = http.createServer(app)

// Configuração Socket.IO para sincronização bidireccional em tempo real
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
})

setSocketIO(io)

io.on('connection', (socket) => {
  console.log(`🔌 Cliente conectado via WebSocket: ${socket.id}`)

  socket.on('join:room', (room) => {
    socket.join(room)
    console.log(`📡 Socket ${socket.id} associado à sala ${room}`)
  })

  socket.on('disconnect', () => {
    console.log(`🔌 Cliente desconectado: ${socket.id}`)
  })
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor UTIP MERN activo na porta ${PORT} [http://localhost:${PORT}]`)
  console.log(`📡 WebSocket Socket.IO pronto para conexões`)
  console.log(`🇲🇿 UTIP – Unidade Técnica de Inteligência Policial – República de Moçambique`)
})

export { app, server }
