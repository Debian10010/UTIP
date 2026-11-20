import express from 'express'
import User from '../models/User.js'
import { generateToken, protect, authorize } from '../middleware/auth.js'
import { auditAction } from '../middleware/audit.js'

const router = express.Router()

// POST /api/auth/login
router.post('/login', auditAction('LOGIN_ATTEMPT', 'auth'), async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Por favor introduza o nome de utilizador e a palavra-passe.',
      })
    }

    const user = await User.findOne({ username: username.toLowerCase().trim() })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas. Utilizador não encontrado na base de dados.',
      })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Palavra-passe incorrecta. Acesso recusado.',
      })
    }

    user.lastLogin = new Date()
    await user.save()

    const token = generateToken(user._id)

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        institution: user.institution || 'PRM',
        organicUnit: user.organicUnit || 'Comando-Geral',
        territorialLevel: user.territorialLevel || 'Nacional',
        positionTitle: user.positionTitle || user.roleTitle || 'Oficial de Inteligência',
        role: user.role,
        roleTitle: user.roleTitle,
        province: user.province || 'Nacional',
        district: user.district || '',
        authorizedModules: user.authorizedModules || [1, 2, 3, 4],
        permissions: user.permissions || ['all'],
        department: user.department,
      },
    })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro interno ao autenticar.', error: err.message })
  }
})

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  })
})

// GET /api/auth/users (Listagem real de utilizadores do MongoDB Atlas)
router.get('/users', protect, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    const mapped = users.map((u) => {
      const obj = u.toObject()
      return {
        ...obj,
        id: obj._id.toString(),
      }
    })
    res.json({ success: true, count: mapped.length, users: mapped })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// POST /api/auth/users (Criar novo utilizador no MongoDB Atlas com hierarquia institucional)
router.post(
  '/users',
  protect,
  authorize('admin', 'admin_nacional', 'administracao', 'comandante'),
  auditAction('CREATE_USER', 'auth'),
  async (req, res) => {
    try {
      const {
        username,
        password,
        name,
        institution,
        organicUnit,
        territorialLevel,
        province,
        district,
        positionTitle,
        role,
        roleTitle,
        authorizedModules,
        permissions,
        department,
      } = req.body

      if (!username || !password || !name) {
        return res.status(400).json({
          success: false,
          message: 'Nome de utilizador, palavra-passe e nome oficial são de preenchimento obrigatório.',
        })
      }

      const cleanUsername = username.toLowerCase().trim()
      const existing = await User.findOne({ username: cleanUsername })
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `O utilizador '${cleanUsername}' já se encontra registado no sistema.`,
        })
      }

      const validInstitution = ['PRM', 'SERNIC', 'MINT'].includes(institution) ? institution : 'PRM'
      const assignedTitle = positionTitle || roleTitle || 'Oficial de Inteligência Policial'
      const assignedRole = role || 'analista'

      const userPermissions =
        Array.isArray(permissions) && permissions.length > 0
          ? permissions
          : ['consulta', 'insercao', 'edicao']

      const userModules =
        Array.isArray(authorizedModules) && authorizedModules.length > 0
          ? authorizedModules
          : [1, 2, 3, 4]

      const newUser = await User.create({
        username: cleanUsername,
        password,
        name: name.trim(),
        institution: validInstitution,
        organicUnit: organicUnit || (validInstitution === 'PRM' ? 'Comando-Geral' : validInstitution === 'SERNIC' ? 'Direcção Central' : 'Gabinete Ministerial'),
        territorialLevel: territorialLevel || 'Nacional',
        province: province || 'Nacional',
        district: district || '',
        positionTitle: assignedTitle,
        role: assignedRole,
        roleTitle: assignedTitle,
        authorizedModules: userModules,
        department: department || `${validInstitution} — UTIP Central`,
        permissions: userPermissions,
        active: true,
      })

      const userObj = newUser.toObject()
      delete userObj.password
      userObj.id = userObj._id.toString()

      res.status(201).json({
        success: true,
        message: 'Utilizador criado com sucesso no MongoDB Atlas com perfil institucional.',
        user: userObj,
      })
    } catch (err) {
      console.error('Erro ao registar utilizador:', err)
      res.status(500).json({ success: false, message: 'Erro ao criar utilizador na base de dados.', error: err.message })
    }
  }
)

// DELETE /api/auth/users/:id (Eliminar utilizador)
router.delete(
  '/users/:id',
  protect,
  authorize('admin', 'admin_nacional', 'administracao', 'comandante'),
  auditAction('DELETE_USER', 'auth'),
  async (req, res) => {
    try {
      const userToDelete = await User.findById(req.params.id)
      if (!userToDelete) {
        return res.status(404).json({ success: false, message: 'Utilizador não encontrado.' })
      }
      if (userToDelete.username === 'admin.demo') {
        return res.status(403).json({
          success: false,
          message: 'O administrador principal do sistema (admin.demo) não pode ser removido.',
        })
      }
      await User.findByIdAndDelete(req.params.id)
      res.json({ success: true, message: 'Utilizador removido com sucesso do MongoDB Atlas.' })
    } catch (err) {
      res.status(500).json({ success: false, error: err.message })
    }
  }
)

export default router
