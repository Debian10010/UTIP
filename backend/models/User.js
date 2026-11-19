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
    // 8 Perfis Oficiais UTIP + compatibilidade
    role: {
      type: String,
      required: true,
      enum: [
        'admin_nacional',
        'direcao_nacional',
        'responsavel_provincial',
        'tecnico_recolha',
        'analista',
        'validador',
        'utilizador_ministerio',
        'dirigente_executivo',
        // Aliases de compatibilidade
        'admin',
        'comandante',
        'operador',
        'auditor',
      ],
      default: 'analista',
    },
    roleTitle: {
      type: String,
      required: true,
      default: 'Analista de Informações',
    },
    province: {
      type: String,
      default: 'Nacional',
    },
    department: {
      type: String,
      default: 'UTIP — Unidade Técnica de Inteligência Policial',
    },
    functionalId: {
      type: String,
      default: 'PRM-UTIP-001',
    },
    active: {
      type: Boolean,
      default: true,
    },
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
