import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { AdminUserModel } from '@/models/Portfolio'
import { hashPassword, requireAdminSession, verifyPassword } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    const body = (await req.json()) as { currentPassword?: string; newPassword?: string }
    const currentPassword = body.currentPassword || ''
    const newPassword = body.newPassword || ''

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: 'New password must be at least 8 characters long.' },
        { status: 400 }
      )
    }

    await connectDB()
    const user = (await AdminUserModel.findById(auth.userId).lean()) as
      | { _id: unknown; passwordHash: string }
      | null
    if (!user) {
      return NextResponse.json({ error: 'Admin user not found.' }, { status: 404 })
    }

    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 })
    }

    await AdminUserModel.findByIdAndUpdate(auth.userId, {
      passwordHash: hashPassword(newPassword),
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to update password' },
      { status: 500 }
    )
  }
}
