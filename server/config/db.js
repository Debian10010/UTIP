import mongoose from 'mongoose'
import fs from 'fs'
import path from 'path'
import { spawn } from 'child_process'

let mongodProcess = null

function getLocalMongodPath() {
  const userHome = process.env.USERPROFILE || process.env.HOME || ''
  const candidates = [
    path.join(userHome, '.cache/mongodb-binaries/mongod-x64-win32-7.0.24.exe'),
    'C:\\data\\mongod.exe',
  ]
  for (const c of candidates) {
    if (fs.existsSync(c)) return c
  }
  return null
}

async function startLocalMongodDaemon() {
  const exePath = getLocalMongodPath()
  if (!exePath) return false

  const dbPath = 'C:\\data\\utip-db'
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true })
  }

  console.log('🔄 Inicializando processo local do MongoDB a partir do cache institucional...')
  mongodProcess = spawn(exePath, ['--dbpath', dbPath, '--port', '27017', '--bind_ip', '127.0.0.1'], {
    detached: true,
    stdio: 'ignore',
  })
  mongodProcess.unref()

  // Aguarda 2 segundos para o socket abrir
  await new Promise((res) => setTimeout(res, 2000))
  return true
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/utip_db'

  try {
    console.log(`🔄 Conectando ao MongoDB (${uri.includes('atlas') ? 'Atlas Remoto' : 'Instância Local'})...`)
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    })
    console.log(`✅ MongoDB Conectado com Sucesso: ${conn.connection.host}`)
    return { type: 'connected', host: conn.connection.host }
  } catch (err) {
    console.warn(`⚠️ Não foi possível conectar de imediato (${err.message}). Tentando iniciar base de dados local...`)

    const started = await startLocalMongodDaemon()
    if (started) {
      try {
        const conn = await mongoose.connect('mongodb://127.0.0.1:27017/utip_db', {
          serverSelectionTimeoutMS: 5000,
        })
        console.log(`✅ MongoDB Local Conectado com Sucesso: ${conn.connection.host}`)
        return { type: 'local_daemon', host: conn.connection.host }
      } catch (retryErr) {
        console.error('❌ Falha na reconexão após iniciar mongod:', retryErr.message)
        throw retryErr
      }
    } else {
      console.error('❌ Binário mongod local não encontrado em cache. Verifique MONGODB_URI no .env.')
      throw err
    }
  }
}

export async function disconnectDB() {
  await mongoose.disconnect()
  if (mongodProcess) {
    try {
      mongodProcess.kill()
    } catch {
      // non-blocking
    }
  }
  console.log('🛑 Conexão à base de dados terminada com segurança.')
}
