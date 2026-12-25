import { NextRequest, NextResponse } from 'next/server'
import { connectDB, isMongoConfigured } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { InquiryModel } from '@/models/Portfolio'

export const dynamic = 'force-dynamic'

export async function GET() {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    await connectDB()
    const items = await InquiryModel.find().sort({ createdAt: -1 }).lean()
    return NextResponse.json({ items })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to fetch inquiries' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        error:
          'Contact storage is not connected yet. Please email Vishwnath0007@gmail.com directly or connect MongoDB in .env.local.',
      },
      { status: 503 }
    )
  }

  try {
    const body = (await req.json()) as Record<string, unknown>
    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim()
    const message = String(body.message || '').trim()

    if (!name || !email || !email.includes('@') || !message) {
      return NextResponse.json(
        { error: 'Please provide your name, a valid email, and a message.' },
        { status: 400 }
      )
    }

    await connectDB()
    const item = await InquiryModel.create({
      name: name.slice(0, 120),
      email: email.slice(0, 160),
      phone: String(body.phone || '').trim().slice(0, 40),
      company: String(body.company || '').trim().slice(0, 120),
      service: String(body.service || 'SEO & Digital Growth').trim().slice(0, 100),
      message: message.slice(0, 3000),
      status: 'new',
    })

    return NextResponse.json({ ok: true, id: String(item._id) }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to submit message' },
      { status: 500 }
    )
  }
}
