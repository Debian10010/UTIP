import express from 'express'
import Notification from '../models/Notification.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// GET /api/notifications
router.get('/', protect, async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(50)
    const unreadCount = await Notification.countDocuments({ isRead: false })
    res.json({ success: true, count: notifications.length, unreadCount, data: notifications })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// PUT /api/notifications/:id/read
router.put('/:id/read', protect, async (req, res) => {
  try {
    const updated = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true })
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// PUT /api/notifications/read-all
router.put('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true })
    res.json({ success: true, message: 'Todas as notificações foram marcadas como lidas.' })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
