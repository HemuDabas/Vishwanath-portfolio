import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import { MediaFileModel } from '@/models/Portfolio'

export const dynamic = 'force-dynamic'

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid media ID' }, { status: 400 })
    }

    await connectDB()
    const doc = (await MediaFileModel.findById(id).lean()) as {
      contentType: string
      data: Buffer | { buffer: Buffer }
    } | null

    if (!doc || !doc.data) {
      return NextResponse.json({ error: 'Logo not found' }, { status: 404 })
    }

    const raw = Buffer.isBuffer(doc.data)
      ? doc.data
      : Buffer.from((doc.data as { buffer: Buffer }).buffer)

    return new NextResponse(new Uint8Array(raw), {
      status: 200,
      headers: {
        'Content-Type': doc.contentType || 'image/png',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Length': String(raw.byteLength),
      },
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to serve logo' },
      { status: 500 }
    )
  }
}
