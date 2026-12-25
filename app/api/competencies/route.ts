import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { CompetencyModel } from '@/models/Portfolio'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await connectDB()
    const items = await CompetencyModel.find().sort({ order: 1, createdAt: 1 }).lean()
    return NextResponse.json({ items })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to fetch competencies' },
      { status: 500 }
    )
  }
}

function safeLogoUrl(raw: unknown): string {
  const val = String(raw || '').trim()
  if (!val) return ''
  if (val.startsWith('/api/media/') || val.startsWith('/')) return val
  if (/^https?:\/\//i.test(val)) return val
  return `https://${val}`
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    const body = (await req.json()) as Record<string, unknown>
    await connectDB()
    const count = await CompetencyModel.countDocuments()

    const item = await CompetencyModel.create({
      name: String(body.name || '').trim(),
      category: String(body.category || 'Search & SEO').trim(),
      logoUrl: safeLogoUrl(body.logoUrl),
      icon: String(body.icon || 'auto').trim() || 'auto',
      order: typeof body.order === 'number' ? body.order : count,
    })

    return NextResponse.json({ ok: true, item }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to create competency' },
      { status: 500 }
    )
  }
}
