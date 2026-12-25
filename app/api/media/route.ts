import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { MediaFileModel } from '@/models/Portfolio'

export const dynamic = 'force-dynamic'

const MAX_BYTES = 2 * 1024 * 1024 // 2 MB max for logos

const ALLOWED_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    const formData = await req.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Please select an image file.' }, { status: 400 })
    }

    const mime = (file.type || '').toLowerCase()
    const ext = file.name.split('.').pop()?.toLowerCase() || ''
    const allowedExt = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'ico']
    if (!ALLOWED_TYPES[mime] && !allowedExt.includes(ext)) {
      return NextResponse.json(
        { error: 'Only PNG, JPG, WebP, GIF, SVG, or ICO logo files are allowed.' },
        { status: 400 }
      )
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Logo file must be smaller than 2 MB.' },
        { status: 400 }
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const contentType = ALLOWED_TYPES[mime]
      ? mime
      : ext === 'svg'
      ? 'image/svg+xml'
      : ext === 'png'
      ? 'image/png'
      : ext === 'webp'
      ? 'image/webp'
      : ext === 'gif'
      ? 'image/gif'
      : 'image/jpeg'

    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'logo.png'

    await connectDB()
    const doc = await MediaFileModel.create({
      fileName: cleanName,
      contentType,
      size: buffer.byteLength,
      data: buffer,
    })

    const id = String(doc._id)
    return NextResponse.json(
      { ok: true, id, url: `/api/media/${id}`, fileName: cleanName },
      { status: 201 }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to upload logo' },
      { status: 500 }
    )
  }
}
