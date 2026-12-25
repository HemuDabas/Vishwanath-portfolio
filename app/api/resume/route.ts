import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { ResumeFileModel, SiteSettingsModel } from '@/models/Portfolio'

export const dynamic = 'force-dynamic'

const MAX_BYTES = 8 * 1024 * 1024 // 8 MB max (well within MongoDB's 16 MB doc limit)

const ALLOWED_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
}

function safeDownloadName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100) || 'Vishavnath_Resume.pdf'
}

export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const doc = (await ResumeFileModel.findOne({ key: 'main' }).lean()) as {
      fileName: string
      contentType: string
      data: Buffer | { buffer: Buffer }
    } | null

    if (!doc || !doc.data) {
      return NextResponse.json({ error: 'No uploaded resume found.' }, { status: 404 })
    }

    const raw = Buffer.isBuffer(doc.data)
      ? doc.data
      : Buffer.from((doc.data as { buffer: Buffer }).buffer)

    const forceDownload = req.nextUrl.searchParams.get('download') === '1'
    const fileName = safeDownloadName(doc.fileName || 'Vishavnath_Resume.pdf')

    return new NextResponse(new Uint8Array(raw), {
      status: 200,
      headers: {
        'Content-Type': doc.contentType || 'application/pdf',
        'Content-Disposition': `${forceDownload ? 'attachment' : 'inline'}; filename="${fileName}"`,
        'Cache-Control': 'no-cache, must-revalidate',
        'Content-Length': String(raw.byteLength),
      },
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to load resume' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    const formData = await req.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Please select a PDF, DOC, or DOCX file.' }, { status: 400 })
    }

    const mime = file.type || ''
    const ext = file.name.split('.').pop()?.toLowerCase() || ''
    const allowedExt = ['pdf', 'doc', 'docx']
    if (!ALLOWED_TYPES[mime] && !allowedExt.includes(ext)) {
      return NextResponse.json(
        { error: 'Only PDF, DOC, or DOCX resume files are allowed.' },
        { status: 400 }
      )
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Resume file must be between 1 byte and 8 MB.' },
        { status: 400 }
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const contentType =
      ALLOWED_TYPES[mime]
        ? mime
        : ext === 'pdf'
        ? 'application/pdf'
        : ext === 'docx'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'application/msword'
    const cleanName = safeDownloadName(file.name)

    await connectDB()
    await ResumeFileModel.findOneAndUpdate(
      { key: 'main' },
      {
        $set: {
          key: 'main',
          fileName: cleanName,
          contentType,
          size: buffer.byteLength,
          data: buffer,
        },
      },
      { upsert: true, returnDocument: 'after' }
    )

    const resumeUrl = `/api/resume?v=${Date.now()}`
    await SiteSettingsModel.findOneAndUpdate(
      { key: 'main' },
      {
        $set: {
          resumeUrl,
          resumeFileName: cleanName,
        },
      },
      { upsert: true }
    )

    return NextResponse.json({
      ok: true,
      resumeUrl,
      resumeFileName: cleanName,
      size: buffer.byteLength,
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to upload resume' },
      { status: 500 }
    )
  }
}

export async function DELETE() {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    await connectDB()
    await ResumeFileModel.deleteOne({ key: 'main' })
    await SiteSettingsModel.findOneAndUpdate(
      { key: 'main' },
      { $set: { resumeUrl: '', resumeFileName: '' } }
    )
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to remove resume' },
      { status: 500 }
    )
  }
}
