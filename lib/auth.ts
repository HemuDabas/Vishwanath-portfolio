import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const SESSION_COOKIE_NAME = 'vn_admin_session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 days
const BCRYPT_ROUNDS = 12

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim()
  if (configured) return configured
  const g = global as typeof global & { __vnDevSessionSecret?: string }
  if (!g.__vnDevSessionSecret) {
    g.__vnDevSessionSecret = crypto.randomBytes(32).toString('hex')
  }
  return g.__vnDevSessionSecret
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, BCRYPT_ROUNDS)
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false
  // Support bcrypt hashes ($2a$, $2b$, $2y$)
  if (/^\$2[aby]\$/.test(storedHash)) {
    return bcrypt.compareSync(password, storedHash)
  }
  // Legacy fallback for any pre-existing scrypt hash (salt:hex)
  const parts = storedHash.split(':')
  if (parts.length !== 2) return false
  const [salt, keyHex] = parts
  const keyBuf = Buffer.from(keyHex, 'hex')
  const derivedBuf = crypto.scryptSync(password, salt, 64)
  if (keyBuf.length !== derivedBuf.length) return false
  return crypto.timingSafeEqual(keyBuf, derivedBuf)
}

export function getEnvAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || 'Vishwnath0007@gmail.com').trim().toLowerCase()
}

export function getEnvAdminPasswordHash(): string {
  const b64 = (process.env.ADMIN_PASSWORD_HASH_B64 || '').trim()
  if (b64) {
    try {
      const decoded = Buffer.from(b64, 'base64').toString('utf8').trim()
      if (/^\$2[aby]\$/.test(decoded)) return decoded
    } catch {
      // fall through
    }
  }
  const rawHash = (process.env.ADMIN_PASSWORD_HASH || '').trim()
  if (/^\$2[aby]\$/.test(rawHash)) return rawHash
  return ''
}

export interface SessionPayload {
  userId: string
  email: string
  name: string
  exp: number
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url')
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8')
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  }
  const body = base64UrlEncode(JSON.stringify(fullPayload))
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url')
  return `${body}.${sig}`
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [body, sig] = parts

  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url')

  const sigBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expected)
  if (sigBuf.length !== expectedBuf.length) return null
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null

  try {
    const parsed = JSON.parse(base64UrlDecode(body)) as SessionPayload
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null
    return parsed
  } catch {
    return null
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE_NAME)?.value
  return verifySessionToken(token)
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
}

export async function requireAdminSession(): Promise<SessionPayload | NextResponse> {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized. Please log in to admin.' }, { status: 401 })
  }
  return session
}
