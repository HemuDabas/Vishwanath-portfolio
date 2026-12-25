import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { sanitizeRichHtml } from '@/lib/sanitize'
import { ExpertiseModel } from '@/models/Portfolio'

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

    const title = String(body.title || '').trim()
    if (!title) {
      return NextResponse.json({ error: 'Title is required.' }, { status: 400 })
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean)
      : String(body.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)

    const item = await ExpertiseModel.findByIdAndUpdate(
      id,
      {
        $set: {
          title,
          descriptionHtml: sanitizeRichHtml(String(body.descriptionHtml || '')),
          icon: String(body.icon || 'technical'),
          tags,
          order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
        },
      },
      { returnDocument: 'after' }
    ).lean()

    if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    return NextResponse.json({ ok: true, item })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to update expertise' },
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
    const deleted = await ExpertiseModel.findByIdAndDelete(id).lean()
    if (!deleted) return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to delete expertise' },
      { status: 500 }
    )
  }
}
