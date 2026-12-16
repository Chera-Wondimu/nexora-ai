
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'

import healthRoutes from './routes/health.routes.js'
import chatRoutes from './routes/chat.routes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Security and middleware
app.use(helmet())

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}))

app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

// API routes
app.use('/api/health', healthRoutes)
app.use('/api/chat', chatRoutes)

// Not found handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Chat-bot server running on http://localhost:${PORT}`)
})
