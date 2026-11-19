import mongoose from 'mongoose'
import dns from 'dns'

// Configura servidores DNS públicos para assegurar resolução estável de SRV
try {
  dns.setServers(['8.8.8.8', '1.1.1.1'])
} catch {}

const DEFAULT_ATLAS_URI =
  'mongodb+srv://clinicaispotec_db_user:v5OoIJpTitr2nsXG@cluster0.fp7hpcx.mongodb.net/utip?retryWrites=true&w=majority'

let memoryServerInstance = null

export async function connectDB() {
  const uri = process.env.MONGODB_URI || DEFAULT_ATLAS_URI

  try {
    console.log(`🔄 Conectando ao MongoDB Atlas (base de dados: utip)...`)
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    })
    console.log(`✅ MongoDB Atlas Conectado com Sucesso: ${conn.connection.host}`)
    return { type: 'atlas', host: conn.connection.host }
  } catch (err) {
    console.warn(`⚠️ Aviso: Conexão direta ao MongoDB Atlas indisponível (${err.message}).`)
    console.log(`🔄 Activando persistência resiliente com MongoDB em Memória...`)

    try {
      if (!memoryServerInstance) {
        const { MongoMemoryServer } = await import('mongodb-memory-server')
        memoryServerInstance = await MongoMemoryServer.create({
          instance: { dbName: 'utip' },
        })
      }
      const memUri = memoryServerInstance.getUri()
      const conn = await mongoose.connect(memUri)
      console.log(`✅ MongoDB Resiliente Local Conectado com Sucesso: ${memUri}`)
      return { type: 'memory', host: memUri }
    } catch (memErr) {
      console.error(`❌ Erro no fallback de MongoDB em memória: ${memErr.message}`)
      throw err
    }
  }
}
