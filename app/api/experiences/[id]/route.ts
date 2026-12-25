import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { sanitizeRichHtml } from '@/lib/sanitize'
import { ExperienceModel } from '@/models/Portfolio'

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

    const company = String(body.company || '').trim()
    const period = String(body.period || '').trim()
    if (!company || !period) {
      return NextResponse.json({ error: 'Company and period are required.' }, { status: 400 })
    }

    const item = await ExperienceModel.findByIdAndUpdate(
      id,
      {
        $set: {
          period,
          company,
          role: String(body.role || '').trim(),
          logoUrl: safeLogoUrl(body.logoUrl),
          location: String(body.location || 'India').trim(),
          summaryHtml: sanitizeRichHtml(String(body.summaryHtml || '')),
          highlightsHtml: sanitizeRichHtml(String(body.highlightsHtml || '')),
          order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
        },
      },
      { returnDocument: 'after' }
    ).lean()

    if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    return NextResponse.json({ ok: true, item })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to update experience' },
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
    const deleted = await ExperienceModel.findByIdAndDelete(id).lean()
    if (!deleted) return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to delete experience' },
      { status: 500 }
    )
  }
}
