import express from 'express'
import http from 'http'
import { Server as SocketIOServer } from 'socket.io'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import { connectDB } from './config/db.js'
import User from './models/User.js'
import StrategicRecord from './models/StrategicRecord.js'
import { ingestAllExcelFiles } from './services/excelIngestion.js'
import { setSocketIO, runFullAIAnalysis } from './services/aiEngine.js'

// Import Routes
import authRoutes from './routes/auth.routes.js'
import recordsRoutes from './routes/records.routes.js'
import aiRoutes from './routes/ai.routes.js'
import reportsRoutes from './routes/reports.routes.js'
import notificationsRoutes from './routes/notifications.routes.js'
import auditRoutes from './routes/audit.routes.js'
import ingestRoutes from './routes/ingest.routes.js'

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
    status: 'ONLINE',
    system: 'UTIP — Sistema Integrado de Inteligência Policial',
    organization: 'Polícia da República de Moçambique',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

// Mount API Routes
app.use('/api/auth', authRoutes)
app.use('/api/records', recordsRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/reports', reportsRoutes)
app.use('/api/notifications', notificationsRoutes)
app.use('/api/audit', auditRoutes)
app.use('/api/ingest', ingestRoutes)

import fs from 'fs'

// Serve Frontend dist in production if available
const distCandidates = [
  path.join(__dirname, '../frontend/dist'),
  path.join(__dirname, '../dist'),
  path.join(__dirname, 'dist'),
]
for (const p of distCandidates) {
  if (fs.existsSync(p)) {
    app.use(express.static(p))
    app.use((req, res, next) => {
      if (req.originalUrl.startsWith('/api')) return next()
      res.sendFile(path.join(p, 'index.html'), (err) => {
        if (err) next()
      })
    })
    break
  }
}

// Seed inicial de utilizadores de teste institucional
async function seedDefaultUsers() {
  const count = await User.countDocuments()
  if (count === 0) {
    console.log('🌱 Criando utilizadores institucionais de demonstração...')
    const defaultUsers = [
      {
        username: 'admin.demo',
        password: 'UTIP-Demo-2026!',
        name: 'Superintendente Principal Mabote',
        role: 'admin',
        roleTitle: 'Administrador de Sistema',
        department: 'Direcção de Tecnologias e Comunicações PRM',
      },
      {
        username: 'comandante.demo',
        password: 'UTIP-Demo-2026!',
        name: 'Comandante Geral da PRM',
        role: 'comandante',
        roleTitle: 'Comandante Geral / Direcção Superior',
        department: 'Comando Geral da Polícia',
      },
      {
        username: 'analista.demo',
        password: 'UTIP-Demo-2026!',
        name: 'Inspector Chefe Cossa',
        role: 'analista',
        roleTitle: 'Analista de Inteligência Policial',
        department: 'UTIP — Secção de Informação Operacional',
      },
      {
        username: 'provincial.demo',
        password: 'UTIP-Demo-2026!',
        name: 'Subinspector Mondlane',
        role: 'responsavel_provincial',
        roleTitle: 'Responsável Provincial de Inteligência',
        province: 'Cabo Delgado',
        department: 'Comando Provincial de Cabo Delgado',
      },
      {
        username: 'operador.demo',
        password: 'UTIP-Demo-2026!',
        name: 'Sargento Ajudante Tembe',
        role: 'operador',
        roleTitle: 'Operador de Registos Autorizado',
        department: 'Centro de Operações Policiais',
      },
      {
        username: 'auditor.demo',
        password: 'UTIP-Demo-2026!',
        name: 'Dra. Graça Nhantumbo',
        role: 'auditor',
        roleTitle: 'Auditora de Conformidade e Direitos',
        department: 'Gabinete de Inspecção e Auditoria PRM',
      },
    ]

    for (const u of defaultUsers) {
      await User.create(u)
    }
    console.log(`✅ ${defaultUsers.length} utilizadores com RBAC configurados com sucesso.`)
  }
}

// Iniciação do Servidor
const PORT = process.env.PORT || 5000

async function bootstrap() {
  try {
    const dbInfo = await connectDB()
    console.log(`💾 Base de Dados pronta (${dbInfo.type.toUpperCase()})`)

    await seedDefaultUsers()

    // Verifica se os questionários Excel precisam ser ingeridos
    const stratCount = await StrategicRecord.countDocuments()
    if (stratCount === 0) {
      await ingestAllExcelFiles(path.join(__dirname, '..'))
      console.log('⚡ Gerando avaliação inicial de IA com dados reais dos questionários...')
      await runFullAIAnalysis()
    }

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
