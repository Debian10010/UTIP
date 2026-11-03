import express from 'express'
import User from '../models/User.js'
import { generateToken, protect } from '../middleware/auth.js'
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
        message: 'Palavra-passe incorreta. Acesso recusado.',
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
        role: user.role,
        roleTitle: user.roleTitle,
        province: user.province,
        department: user.department,
        permissions: user.permissions,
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

// GET /api/auth/users (Gestão de Utilizadores)
router.get('/users', protect, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    res.json({ success: true, count: users.length, users })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
