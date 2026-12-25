import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { CompetencyModel } from '@/models/Portfolio'

function safeLogoUrl(raw: unknown): string {
  const val = String(raw || '').trim()
  if (!val) return ''
  if (val.startsWith('/api/media/') || val.startsWith('/')) return val
  if (/^https?:\/\//i.test(val)) return val
  return `https://${val}`
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    const { id } = await context.params
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid item ID' }, { status: 400 })
    }
    const body = (await req.json()) as Record<string, unknown>
    await connectDB()

    const name = String(body.name || '').trim()
    if (!name) {
      return NextResponse.json({ error: 'Competency name is required.' }, { status: 400 })
    }

    const item = await CompetencyModel.findByIdAndUpdate(
      id,
      {
        $set: {
          name,
          category: String(body.category || 'Search & SEO').trim(),
          logoUrl: safeLogoUrl(body.logoUrl),
          icon: String(body.icon || 'auto').trim() || 'auto',
          order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
        },
      },
      { returnDocument: 'after' }
    ).lean()

    if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    return NextResponse.json({ ok: true, item })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to update competency' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    const { id } = await context.params
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid item ID' }, { status: 400 })
    }
    await connectDB()
    const deleted = await CompetencyModel.findByIdAndDelete(id).lean()
    if (!deleted) return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to delete competency' },
      { status: 500 }
    )
  }
}
