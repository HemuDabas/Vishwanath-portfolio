import { NextRequest, NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/auth'
import { seedPortfolioIfEmpty } from '@/lib/portfolioService'
import { isMongoConfigured } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: 'MongoDB is not configured. Replace <db_password> in .env.local first.' },
      { status: 503 }
    )
  }

  try {
    const force = req.nextUrl.searchParams.get('force') === 'true'
    const result = await seedPortfolioIfEmpty(force)
    return NextResponse.json({ ok: true, ...result })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Seed failed' },
      { status: 500 }
    )
  }
}
