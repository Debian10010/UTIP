import express from 'express'
import http from 'http'
import { Server as SocketIOServer } from 'socket.io'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import { connectDB } from './config/db.js'
import { seedInitialData } from './services/seedService.js'
import { setSocketIO } from './services/aiEngine.js'

// Import Routes
import authRoutes from './routes/auth.routes.js'
import recordsRoutes from './routes/records.routes.js'
import aiRoutes from './routes/ai.routes.js'
import reportsRoutes from './routes/reports.routes.js'
import notificationsRoutes from './routes/notifications.routes.js'
import auditRoutes from './routes/audit.routes.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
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

// Middlewares
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'UTIP — Unidade Técnica de Inteligência Policial',
    country: 'Moçambique',
    timestamp: new Date().toISOString(),
    database: 'MongoDB Atlas (Cluster 0 / utip)',
  })
})

// Rotas da API
app.use('/api/auth', authRoutes)
app.use('/api/records', recordsRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/reports', reportsRoutes)
app.use('/api/notifications', notificationsRoutes)
app.use('/api/audit', auditRoutes)

// Iniciação do Servidor
const PORT = process.env.PORT || 5000

async function bootstrap() {
  try {
    const dbInfo = await connectDB()
    console.log(`💾 Base de Dados pronta: MongoDB Atlas (${dbInfo.host})`)

    // Inicialização mínima conforme regra: apenas 2 registos de teste e utilizadores essenciais
    await seedInitialData()

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Servidor UTIP MERN activo na porta ${PORT} [http://localhost:${PORT}]`)
      console.log(`📡 WebSocket Socket.IO pronto para conexões`)
      console.log(`🛡️ UTIP — Unidade Técnica de Inteligência Policial · República de Moçambique`)
    })
  } catch (err) {
    console.error('❌ Falha fatal ao inicializar o servidor UTIP:', err)
    process.exit(1)
  }
}

bootstrap()

export { app, server }
