
import { Router } from 'express'

const router = Router()

router.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Chat-bot API is running!',
    status: 'healthy',
    timestamp: new Date().toISOString()
  })
})

export default router
