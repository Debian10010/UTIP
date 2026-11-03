import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const JWT_SECRET = process.env.JWT_SECRET || 'utip_police_intelligence_jwt_secret_mozambique_2026'

export async function protect(req, res, next) {
  let token

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Acesso não autorizado. Token de autenticação institucional ausente.',
    })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    const user = await User.findById(decoded.id).select('-password')

    if (!user || !user.active) {
      return res.status(401).json({
        success: false,
        message: 'Utilizador inativo ou não autorizado.',
      })
    }

    req.user = user
    next()
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Sessão expirada ou inválida. Por favor volte a autenticar-se.',
      error: err.message,
    })
  }
}

/**
 * RBAC Middleware
 * Roles:
 * - admin: Administrador de Sistema
 * - comandante: Comandante Geral / Direcção Superior
 * - analista: Analista de Inteligência Policial
 * - responsavel_provincial: Responsável Provincial
 * - operador: Operador Autorizado
 * - auditor: Auditor de Conformidade e Direitos
 */
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Utilizador não autenticado.' })
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Acesso interdito. O perfil '${req.user.roleTitle || req.user.role}' não tem permissão para executar esta acção.`,
      })
    }
    next()
  }
}

export function generateToken(id) {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '12h',
  })
}
