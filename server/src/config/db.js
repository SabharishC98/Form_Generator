import mongoose from 'mongoose'

let dbReady = false

const buildMongoUriFromParts = () => {
  const hosts = process.env.MONGODB_HOSTS?.trim()
  if (!hosts) {
    return process.env.MONGODB_URI?.trim()
  }
  const user = encodeURIComponent(process.env.MONGODB_USER || '')
  const pass = encodeURIComponent(process.env.MONGODB_PASS || '')
  const db = process.env.MONGODB_DB || 'typeform-clone'
  const opts = process.env.MONGODB_OPTS || 'retryWrites=true&w=majority'
  return `mongodb+srv://${user}:${pass}@${hosts}/${db}?${opts}`
}

const formatMongoError = (err) => {
  if (err.message?.includes('ENOTFOUND')) return 'Cannot resolve database host — check MONGODB_URI hostname.'
  if (err.message?.includes('Authentication failed')) return 'Database authentication failed — check username and password.'
  if (err.message?.includes('ECONNREFUSED')) return 'Database connection refused — is mongod running?'
  if (err.codeName === 'AtlasError') return `Atlas error: ${err.message}`
  return err.message || 'Unknown database error.'
}

export const connectDb = async () => {
  const uri = buildMongoUriFromParts()
  if (!uri) {
    console.error('[db] No MONGODB_URI or MONGODB_HOSTS configured.')
    return
  }
  try {
    await mongoose.connect(uri)
    dbReady = true
    console.log('[db] MongoDB connected successfully.')
  } catch (err) {
    dbReady = false
    console.error(`[db] Connection failed: ${formatMongoError(err)}`)
  }

  mongoose.connection.on('disconnected', () => {
    dbReady = false
    console.warn('[db] MongoDB disconnected.')
  })
  mongoose.connection.on('reconnected', () => {
    dbReady = true
    console.log('[db] MongoDB reconnected.')
  })
}

export const isDbReady = () => dbReady
