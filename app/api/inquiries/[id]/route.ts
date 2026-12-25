import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { InquiryModel } from '@/models/Portfolio'

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    const { id } = await context.params
    const body = (await req.json()) as { status?: string }
    const allowed = ['new', 'read', 'replied']
    const status = allowed.includes(String(body.status)) ? String(body.status) : 'read'
    await connectDB()
    const item = await InquiryModel.findByIdAndUpdate(id, { $set: { status } }, { new: true }).lean()
    if (!item) return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 })
    return NextResponse.json({ ok: true, item })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to update inquiry' },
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
    await connectDB()
    await InquiryModel.findByIdAndDelete(id)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to delete inquiry' },
      { status: 500 }
    )
  }
}
