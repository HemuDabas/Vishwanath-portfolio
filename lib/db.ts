import mongoose from 'mongoose'
import { DB_NAME } from './defaultData'

interface MongooseCache {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

declare global {
  var __vnMongooseCache: MongooseCache | undefined
}

const cached: MongooseCache = global.__vnMongooseCache ?? { conn: null, promise: null }
global.__vnMongooseCache = cached

export function getRawMongoUri(): string {
  return (process.env.MONGO_URI || process.env.MONGODB_URI || '').trim()
}

export function isMongoConfigured(): boolean {
  const uri = getRawMongoUri()
  if (!uri) return false
  if (uri.includes('<db_password>') || uri.includes('<password>')) return false
  return uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://')
}

export async function connectDB(): Promise<typeof mongoose> {
  if (!isMongoConfigured()) {
    const uri = getRawMongoUri()
    if (uri.includes('<db_password>')) {
      throw new Error('Replace <db_password> in .env.local with your MongoDB Atlas password.')
    }
    throw new Error('MONGO_URI is not configured in .env.local.')
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn
  }

  if (!cached.promise) {
    const uri = getRawMongoUri()
    cached.promise = mongoose
      .connect(uri, {
        dbName: DB_NAME,
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      })
      .catch((err) => {
        cached.promise = null
        throw err
      })
  }

  cached.conn = await cached.promise
  return cached.conn
}
