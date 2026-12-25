import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { sanitizeRichHtml } from '@/lib/sanitize'
import { EducationModel } from '@/models/Portfolio'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await connectDB()
    const items = await EducationModel.find().sort({ order: 1, createdAt: 1 }).lean()
    return NextResponse.json({ items })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to fetch education' },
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
    const count = await EducationModel.countDocuments()

    const item = await EducationModel.create({
      degree: String(body.degree || '').trim(),
      institution: String(body.institution || '').trim(),
      detailHtml: sanitizeRichHtml(String(body.detailHtml || '')),
      badge: String(body.badge || 'Qualification').trim(),
      order: typeof body.order === 'number' ? body.order : count,
    })

    return NextResponse.json({ ok: true, item }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to create education' },
      { status: 500 }
    )
  }
}
