import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

let mongoMemoryServer = null

export async function connectDB() {
  const uri = process.env.MONGODB_URI

  if (uri && uri.trim().length > 0 && !uri.includes('your-atlas-uri-here')) {
    try {
      console.log('🔄 Conectando ao MongoDB Atlas...')
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      })
      console.log(`✅ MongoDB Atlas Conectado: ${conn.connection.host}`)
      return { type: 'atlas', host: conn.connection.host }
    } catch (err) {
      console.warn(`⚠️ Falha ao conectar ao MongoDB Atlas (${err.message}). Ativando modo resiliente em memória...`)
    }
  } else {
    console.log('ℹ️ MONGODB_URI não configurada. Inicializando base de dados em memória para desenvolvimento e testes...')
  }

  // Fallback Resiliente: MongoMemoryServer usando binário 7.0.24 já disponível em cache local
  try {
    mongoMemoryServer = await MongoMemoryServer.create({
      binary: {
        version: '7.0.24',
        downloadDir: `${process.env.USERPROFILE || process.env.HOME}/.cache/mongodb-binaries`,
        skipMD5: true,
      },
    })
    const memUri = mongoMemoryServer.getUri()
    const conn = await mongoose.connect(memUri)
    console.log(`✅ MongoDB Em Memória Conectado com Sucesso: ${conn.connection.host}`)
    return { type: 'memory', host: conn.connection.host, uri: memUri }
  } catch (memErr) {
    console.error('❌ Erro crítico ao iniciar base de dados em memória:', memErr.message)
    throw memErr
  }
}

export async function disconnectDB() {
  await mongoose.disconnect()
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop()
  }
  console.log('🛑 Conexão à base de dados terminada com segurança.')
}
