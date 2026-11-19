// UTIP – Aplicação Express (exportável para Vercel Serverless)
// Este ficheiro NÃO chama server.listen – é importado pelo api/index.js (Vercel)
// e pelo server.js (desenvolvimento local).

import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { connectDB } from './config/db.js'
import { seedInitialData } from './services/seedService.js'

// Importação das Rotas
import authRoutes from './routes/auth.routes.js'
import recordsRoutes from './routes/records.routes.js'
import aiRoutes from './routes/ai.routes.js'
import reportsRoutes from './routes/reports.routes.js'
import notificationsRoutes from './routes/notifications.routes.js'
import auditRoutes from './routes/audit.routes.js'
import ingestRoutes from './routes/ingest.routes.js'

dotenv.config()

const app = express()

// ─── Middlewares ───────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// ─── Ligação à Base de Dados (singleton para serverless) ──────────────────────
let isConnected = false

async function ensureDB() {
  if (!isConnected) {
    await connectDB()
    await seedInitialData()
    isConnected = true
  }
}

// Middleware que garante ligação ao MongoDB antes de cada pedido
app.use(async (req, res, next) => {
  try {
    await ensureDB()
    next()
  } catch (err) {
    console.error('Erro ao ligar ao MongoDB Atlas:', err.message)
    res.status(503).json({
      error: 'Base de dados indisponível',
      message: 'Não foi possível estabelecer ligação ao MongoDB Atlas. Tente novamente.',
    })
  }
})

// ─── Healthcheck ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'UTIP – Unidade Técnica de Inteligência Policial',
    country: 'Moçambique',
    timestamp: new Date().toISOString(),
    database: 'MongoDB Atlas (Cluster 0 / utip)',
    environment: process.env.NODE_ENV || 'development',
  })
})

// ─── Rotas da API ─────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/records', recordsRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/reports', reportsRoutes)
app.use('/api/notifications', notificationsRoutes)
app.use('/api/audit', auditRoutes)
app.use('/api/ingest', ingestRoutes)

// ─── Rota raiz ────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    name: 'UTIP API',
    version: '1.0.0',
    description: 'Unidade Técnica de Inteligência Policial – República de Moçambique',
    endpoints: '/api/health | /api/auth | /api/records | /api/ai | /api/reports | /api/notifications | /api/audit',
  })
})

// ─── Tratamento de erros global ───────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err)
  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  })
})

export default app
