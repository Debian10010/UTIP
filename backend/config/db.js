import mongoose from 'mongoose'
import dns from 'dns'

// Configura servidores DNS públicos para assegurar resolução estável de SRV
try {
  dns.setServers(['8.8.8.8', '1.1.1.1'])
} catch {}

const DEFAULT_ATLAS_URI =
  'mongodb+srv://clinicaispotec_db_user:v5OoIJpTitr2nsXG@cluster0.fp7hpcx.mongodb.net/utip?retryWrites=true&w=majority'

export async function connectDB() {
  const uri = process.env.MONGODB_URI || DEFAULT_ATLAS_URI

  try {
    console.log(`🔄 Conectando ao MongoDB Atlas (base de dados: utip)...`)
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 12000,
    })
    console.log(`✅ MongoDB Atlas Conectado com Sucesso: ${conn.connection.host}`)
    return { type: 'atlas', host: conn.connection.host }
  } catch (err) {
    console.error(`❌ Erro ao conectar ao MongoDB Atlas: ${err.message}`)
    throw err
  }
}
