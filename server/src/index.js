import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import {connectDb, isDbReady} from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import formRoutes from './routes/formRoutes.js'

dotenv.config()

const app = express()
const port = process.env.PORT || 5000
const host = process.env.HOST || '127.0.0.1'

// CORS configuration
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
const allowedOrigins = new Set([
  clientUrl,
  'http://localhost:5173',
  'http://127.0.0.1:5173'
])

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true)
    } else {
      callback(null, false)
    }
  },
  credentials: true
}))

app.use(express.json({limit: '2mb'}))

// Health check — always reachable
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: isDbReady() ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  })
})

// Auth routes (bypass db-ready check — JWT-protected)
app.use('/api/auth', authRoutes)

// Database-ready middleware for form routes
app.use('/api', (req, res, next) => {
  if (!isDbReady()) {
    return res.status(503).json({message: 'Database is not available. Please try again shortly.'})
  }
  next()
})

// Form routes
app.use('/api', formRoutes)

// 404 fallback
app.use((req, res) => {
  res.status(404).json({message: 'Endpoint not found.'})
})

// Global error handler
app.use((err, req, res, next) => {
  console.error('[server] Unhandled error:', err)
  res.status(500).json({message: 'Internal server error.'})
})

// Start server
const start = async () => {
  await connectDb()
  app.listen(port, host, () => {
    console.log(`[server] Running at http://${host}:${port}`)
    console.log(`[server] Client URL: ${clientUrl}`)
    console.log(`[server] DB status: ${isDbReady() ? 'connected' : 'disconnected'}`)
    console.log(`[server] Groq AI: ${process.env.GROQ_API_KEY?.trim() && process.env.GROQ_API_KEY !== 'gsk_your_groq_api_key_here' ? 'configured' : 'using fallback'}`)
  })
}

start().catch((err) => {
  console.error('[server] Fatal startup error:', err)
  process.exit(1)
})
