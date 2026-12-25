import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { sanitizeRichHtml } from '@/lib/sanitize'
import { SiteSettingsModel } from '@/models/Portfolio'

export const dynamic = 'force-dynamic'

export async function PUT(req: NextRequest) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    const body = (await req.json()) as Record<string, unknown>
    await connectDB()

    const update = {
      defaultTheme: body.defaultTheme === 'dark' ? 'dark' : 'light',
      siteTitle: String(body.siteTitle || ''),
      siteDescription: String(body.siteDescription || ''),
      brandName: String(body.brandName || 'Vishavnath'),
      location: String(body.location || ''),
      heroEyebrow: String(body.heroEyebrow || ''),
      heroName: String(body.heroName || 'Vishavnath'),
      heroRoleLine1: String(body.heroRoleLine1 || ''),
      heroRoleLine2: String(body.heroRoleLine2 || ''),
      heroTagline: String(body.heroTagline || ''),
      heroSummaryHtml: sanitizeRichHtml(String(body.heroSummaryHtml || '')),
      heroPrimaryCtaLabel: String(body.heroPrimaryCtaLabel || 'Get in touch'),
      heroPrimaryCtaHref: String(body.heroPrimaryCtaHref || '#contact'),
      heroSecondaryCtaLabel: String(body.heroSecondaryCtaLabel || 'Explore journey'),
      heroSecondaryCtaHref: String(body.heroSecondaryCtaHref || '#expertise'),
      stats: Array.isArray(body.stats)
        ? body.stats
            .map((s) => ({
              value: String((s as Record<string, unknown>).value || '').trim(),
              label: String((s as Record<string, unknown>).label || '').trim(),
            }))
            .filter((s) => s.value || s.label)
        : [],
      aboutEyebrow: String(body.aboutEyebrow || '04 / About me'),
      aboutHeading: String(body.aboutHeading || 'Behind the work'),
      aboutHtml: sanitizeRichHtml(String(body.aboutHtml || '')),
      showPersonalDetails: Boolean(body.showPersonalDetails),
      personalDetails: {
        fullName: String((body.personalDetails as Record<string, unknown>)?.fullName || ''),
        dateOfBirth: String((body.personalDetails as Record<string, unknown>)?.dateOfBirth || ''),
        fatherName: String((body.personalDetails as Record<string, unknown>)?.fatherName || ''),
        maritalStatus: String(
          (body.personalDetails as Record<string, unknown>)?.maritalStatus || ''
        ),
        permanentAddress: String(
          (body.personalDetails as Record<string, unknown>)?.permanentAddress || ''
        ),
        languages: String((body.personalDetails as Record<string, unknown>)?.languages || ''),
      },
      contactEyebrow: String(body.contactEyebrow || '05 / Contact'),
      contactHeading: String(body.contactHeading || 'Let’s talk search'),
      contactSubtextHtml: sanitizeRichHtml(String(body.contactSubtextHtml || '')),
      email: String(body.email || ''),
      phonePrimary: String(body.phonePrimary || ''),
      phoneSecondary: String(body.phoneSecondary || ''),
      website: String(body.website || ''),
      footerNote: String(body.footerNote || ''),
    }

    const doc = await SiteSettingsModel.findOneAndUpdate(
      { key: 'main' },
      { $set: update },
      { new: true, upsert: true }
    ).lean()

    return NextResponse.json({ ok: true, data: doc })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to save settings' },
      { status: 500 }
    )
  }
}
