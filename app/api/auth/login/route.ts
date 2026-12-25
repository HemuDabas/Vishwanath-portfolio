import { NextRequest, NextResponse } from 'next/server'
import { connectDB, isMongoConfigured } from '@/lib/db'
import { AdminUserModel } from '@/models/Portfolio'
import {
  getEnvAdminEmail,
  getEnvAdminPasswordHash,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from '@/lib/auth'
import { seedPortfolioIfEmpty } from '@/lib/portfolioService'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string }
    const email = (body.email || '').trim().toLowerCase()
    const password = body.password || ''

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    const envEmail = getEnvAdminEmail()
    const envHash = getEnvAdminPasswordHash()

    // Preview/offline login when MongoDB Atlas password has not been added yet
    if (!isMongoConfigured()) {
      if (envHash && email === envEmail && verifyPassword(password, envHash)) {
        const token = signSessionToken({
          userId: 'env-admin',
          email: envEmail,
          name: 'Vishavnath',
        })
        const res = NextResponse.json({
          ok: true,
          mode: 'preview',
          user: { email: envEmail, name: 'Vishavnath' },
        })
        setSessionCookie(res, token)
        return res
      }
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
    }

    await connectDB()

    let user = (await AdminUserModel.findOne({ email }).lean()) as
      | { _id: unknown; email: string; name?: string; passwordHash: string }
      | null

    // Auto-seed the admin account in MongoDB using the configured bcrypt hash on first login
    if (!user) {
      const totalAdmins = await AdminUserModel.countDocuments()
      if (totalAdmins === 0 && envHash && email === envEmail && verifyPassword(password, envHash)) {
        const created = await AdminUserModel.create({
          email: envEmail,
          name: 'Vishavnath',
          passwordHash: envHash,
          role: 'admin',
        })
        await seedPortfolioIfEmpty(false)
        user = {
          _id: created._id,
          email: envEmail,
          name: 'Vishavnath',
          passwordHash: envHash,
        }
        const token = signSessionToken({
          userId: String(user._id),
          email: user.email,
          name: user.name || 'Vishavnath',
        })
        const res = NextResponse.json({ ok: true, user: { email: user.email, name: user.name } })
        setSessionCookie(res, token)
        return res
      }

      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
    }

    if (!verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
    }

    const token = signSessionToken({
      userId: String(user._id),
      email: user.email,
      name: user.name || 'Vishavnath',
    })
    const res = NextResponse.json({ ok: true, user: { email: user.email, name: user.name } })
    setSessionCookie(res, token)
    return res
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Login failed' },
      { status: 500 }
    )
  }
}
