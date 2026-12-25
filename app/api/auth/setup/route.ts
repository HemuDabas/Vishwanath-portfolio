import { NextRequest, NextResponse } from 'next/server'
import { connectDB, isMongoConfigured } from '@/lib/db'
import { AdminUserModel } from '@/models/Portfolio'
import { hashPassword, setSessionCookie, signSessionToken } from '@/lib/auth'
import { seedPortfolioIfEmpty } from '@/lib/portfolioService'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: 'MongoDB is not configured. Replace <db_password> in .env.local first.' },
      { status: 503 }
    )
  }

  try {
    await connectDB()
    const existingCount = await AdminUserModel.countDocuments()
    if (existingCount > 0) {
      return NextResponse.json(
        { error: 'Admin account already exists. Please log in instead.' },
        { status: 409 }
      )
    }

    const body = (await req.json()) as { name?: string; email?: string; password?: string }
    const name = (body.name || 'Vishavnath').trim()
    const email = (body.email || '').trim().toLowerCase()
    const password = body.password || ''

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      )
    }

    const created = await AdminUserModel.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'admin',
    })

    // Seed portfolio collections so MongoDB Compass is immediately populated!
    await seedPortfolioIfEmpty(false)

    const token = signSessionToken({
      userId: String(created._id),
      email,
      name,
    })
    const res = NextResponse.json({ ok: true, user: { email, name } })
    setSessionCookie(res, token)
    return res
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Setup failed' },
      { status: 500 }
    )
  }
}
