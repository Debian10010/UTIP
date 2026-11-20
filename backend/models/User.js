import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    // Instituição: PRM, SERNIC ou MINT
    institution: {
      type: String,
      required: true,
      enum: ['PRM', 'SERNIC', 'MINT'],
      default: 'PRM',
    },
    // Unidade Orgânica (ex: Comando-Geral, Direcção Central, Gabinete Ministerial, etc.)
    organicUnit: {
      type: String,
      default: 'Comando-Geral',
    },
    // Nível Territorial: Nacional, Provincial, Distrital, Local
    territorialLevel: {
      type: String,
      enum: ['Nacional', 'Provincial', 'Distrital', 'Local', 'Esquadra', 'Posto'],
      default: 'Nacional',
    },
    // Província de actuação
    province: {
      type: String,
      default: 'Nacional',
    },
    // Distrito (se aplicável)
    district: {
      type: String,
      default: '',
    },
    // Cargo ou Função formal (sem misturar comandante PRM com director SERNIC)
    positionTitle: {
      type: String,
      required: true,
      default: 'Oficial de Inteligência Policial',
    },
    // Papel do sistema / nível técnico
    role: {
      type: String,
      required: true,
      default: 'analista',
    },
    roleTitle: {
      type: String,
      default: 'Oficial de Inteligência',
    },
    // Módulos com autorização de acesso: [1, 2, 3, 4]
    authorizedModules: {
      type: [Number],
      default: [1, 2, 3, 4],
    },
    department: {
      type: String,
      default: 'UTIP — Unidade Técnica de Inteligência Policial',
    },
    functionalId: {
      type: String,
      default: 'MZ-POL-001',
    },
    active: {
      type: Boolean,
      default: true,
    },
    // Permissões granulares: consulta, insercao, edicao, validacao, exportacao, administracao, executivo_mint
    permissions: [
      {
        type: String,
      },
    ],
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
)

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password)
}

export default mongoose.model('User', UserSchema)
