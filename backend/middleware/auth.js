import jwt from 'jsonwebtoken'
import User from '../models/User.js'

function getSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('Configuração de Segurança Crítica: A variável de ambiente JWT_SECRET é obrigatória e deve ser configurada.')
  }
  return secret
}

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
    const secret = getSecret()
    const decoded = jwt.verify(token, secret)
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
      message: 'Sessão expirada, inválida ou erro de configuração JWT.',
      error: err.message,
    })
  }
}

/**
 * RBAC Middleware compatível com a Hierarquia PRM / SERNIC / MINT
 * Verifica se o utilizador possui o papel ou permissão necessária.
 */
export function authorize(...rolesOrPerms) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Utilizador não autenticado.' })
    }

    const u = req.user

    // Administradores e Comando Superior têm acesso irrestrito
    if (
      u.role === 'admin' ||
      u.role === 'admin_nacional' ||
      u.permissions?.includes('all') ||
      u.permissions?.includes('administracao')
    ) {
      return next()
    }

    // Verifica compatibilidade de papéis institucionais
    const matchesRole = rolesOrPerms.some((r) => {
      if (r === u.role) return true
      if (r === 'admin' && (u.role === 'admin_nacional' || u.permissions?.includes('administracao'))) return true
      if (r === 'comandante' && (u.role === 'direcao_nacional' || u.role === 'dirigente_executivo' || u.institution === 'PRM')) return true
      return false
    })

    // Verifica permissões granulares
    const matchesPerm = rolesOrPerms.some((p) => u.permissions?.includes(p))

    if (!matchesRole && !matchesPerm) {
      return res.status(403).json({
        success: false,
        message: `Acesso interdito. O utilizador '${u.name}' (${u.positionTitle || u.roleTitle}) da ${u.institution || 'instituição'} não possui a autorização necessária.`,
      })
    }
    next()
  }
}

/**
 * Middleware para validar autorização específica por módulo
 */
export function checkModuleAccess(moduleNumber) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Utilizador não autenticado.' })
    }
    const u = req.user
    if (
      u.role === 'admin' ||
      u.role === 'admin_nacional' ||
      u.permissions?.includes('all') ||
      u.permissions?.includes('administracao')
    ) {
      return next()
    }

    if (u.authorizedModules && u.authorizedModules.length > 0 && !u.authorizedModules.includes(Number(moduleNumber))) {
      return res.status(403).json({
        success: false,
        message: `Acesso recusado ao Módulo ${moduleNumber}. O utilizador não possui autorização funcional para este módulo.`,
      })
    }
    next()
  }
}

/**
 * Middleware para impedir acesso a informação fora da instituição ou âmbito territorial autorizado
 */
export function checkTerritorialScope(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Utilizador não autenticado.' })
  }
  const u = req.user

  // Administrador ou Âmbito Nacional tem acesso global
  if (
    u.role === 'admin' ||
    u.role === 'admin_nacional' ||
    u.territorialLevel === 'Nacional' ||
    u.permissions?.includes('all') ||
    u.permissions?.includes('administracao')
  ) {
    return next()
  }

  // Se o utilizador tiver âmbito provincial, verificar se tenta aceder a outra província
  const requestedProvince = req.query.province || req.body.province || req.params.province
  if (requestedProvince && requestedProvince !== 'Todas' && requestedProvince !== 'Nacional') {
    if (u.province && u.province !== 'Nacional' && requestedProvince !== u.province) {
      return res.status(403).json({
        success: false,
        message: `Acesso interdito ao território '${requestedProvince}'. A sua jurisdição está circunscrita a '${u.province}'.`,
      })
    }
  }

  next()
}

export function generateToken(id) {
  const secret = getSecret()
  return jwt.sign({ id }, secret, {
    expiresIn: process.env.JWT_EXPIRE || '12h',
  })
}
