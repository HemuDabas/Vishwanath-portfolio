import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { sanitizeRichHtml } from '@/lib/sanitize'
import { EducationModel } from '@/models/Portfolio'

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

    const degree = String(body.degree || '').trim()
    const institution = String(body.institution || '').trim()
    if (!degree || !institution) {
      return NextResponse.json({ error: 'Degree and institution are required.' }, { status: 400 })
    }

    const item = await EducationModel.findByIdAndUpdate(
      id,
      {
        $set: {
          degree,
          institution,
          detailHtml: sanitizeRichHtml(String(body.detailHtml || '')),
          badge: String(body.badge || 'Qualification').trim(),
          order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
        },
      },
      { returnDocument: 'after' }
    ).lean()

    if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    return NextResponse.json({ ok: true, item })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to update education' },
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
    const deleted = await EducationModel.findByIdAndDelete(id).lean()
    if (!deleted) return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to delete education' },
      { status: 500 }
    )
  }
}
