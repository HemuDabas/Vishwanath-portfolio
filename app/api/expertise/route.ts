import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { sanitizeRichHtml } from '@/lib/sanitize'
import { ExpertiseModel } from '@/models/Portfolio'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await connectDB()
    const items = await ExpertiseModel.find().sort({ order: 1, createdAt: 1 }).lean()
    return NextResponse.json({ items })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to fetch expertise' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    const body = (await req.json()) as Record<string, unknown>
    await connectDB()

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean)
      : String(body.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)

    const count = await ExpertiseModel.countDocuments()
    const item = await ExpertiseModel.create({
      title: String(body.title || 'New Expertise').trim(),
      descriptionHtml: sanitizeRichHtml(String(body.descriptionHtml || '')),
      icon: String(body.icon || 'technical'),
      tags,
      order: typeof body.order === 'number' ? body.order : count,
    })

    return NextResponse.json({ ok: true, item }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to create expertise' },
      { status: 500 }
    )
  }
}
