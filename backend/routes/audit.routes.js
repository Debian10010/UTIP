import express from 'express'
import AuditLog from '../models/AuditLog.js'
import { protect, authorize } from '../middleware/auth.js'

const router = express.Router()

// GET /api/audit (Exclusivo para Auditor, Comandante e Admin)
router.get('/', protect, authorize('admin', 'comandante', 'auditor'), async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100)
    res.json({ success: true, count: logs.length, data: logs })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
