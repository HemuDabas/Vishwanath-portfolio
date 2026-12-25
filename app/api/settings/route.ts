import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { requireAdminSession } from '@/lib/auth'
import { sanitizeRichHtml } from '@/lib/sanitize'
import { SiteSettingsModel } from '@/models/Portfolio'

export const dynamic = 'force-dynamic'

const VALID_PLATFORMS = new Set([
  'linkedin',
  'instagram',
  'twitter',
  'facebook',
  'youtube',
  'github',
  'whatsapp',
  'telegram',
  'medium',
  'behance',
  'dribbble',
  'pinterest',
  'threads',
  'website',
])

function safeExternalUrl(raw: string): string {
  const val = raw.trim()
  if (!val) return ''
  if (val.startsWith('/api/resume') || val.startsWith('#') || val.startsWith('/')) return val
  if (/^(https?:\/\/|mailto:|tel:)/i.test(val)) return val
  return `https://${val}`
}

function normalizeNavLinks(input: unknown, prefix: string) {
  if (!Array.isArray(input)) return []
  return input
    .map((item, idx) => {
      const n = item as Record<string, unknown>
      const label = String(n.label || '').trim()
      const href = safeExternalUrl(String(n.href || ''))
      if (!label || !href) return null
      return {
        id: String(n.id || `${prefix}-${Date.now()}-${idx}`),
        label,
        href,
        external: Boolean(n.external),
      }
    })
    .filter(Boolean)
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminSession()
  if (auth instanceof NextResponse) return auth

  try {
    const body = (await req.json()) as Record<string, unknown>
    await connectDB()

    const socialLinks = Array.isArray(body.socialLinks)
      ? body.socialLinks
          .map((item, idx) => {
            const s = item as Record<string, unknown>
            const url = safeExternalUrl(String(s.url || ''))
            if (!url) return null
            const rawPlat = String(s.platform || 'linkedin').toLowerCase()
            const platform = VALID_PLATFORMS.has(rawPlat) ? rawPlat : 'website'
            return {
              id: String(s.id || `social-${Date.now()}-${idx}`),
              platform,
              label: String(s.label || '').trim(),
              url,
            }
          })
          .filter(Boolean)
      : []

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
      resumeUrl: safeExternalUrl(String(body.resumeUrl || '')),
      resumeLabel: String(body.resumeLabel || 'Download Resume').trim() || 'Download Resume',
      resumeFileName: String(body.resumeFileName || '').trim(),
      socialLinks,
      navLinks: normalizeNavLinks(body.navLinks, 'nav'),
      navCtaLabel: String(body.navCtaLabel || 'Let’s talk').trim() || 'Let’s talk',
      navCtaHref: safeExternalUrl(String(body.navCtaHref || '#contact')) || '#contact',
      footerLinks: normalizeNavLinks(body.footerLinks, 'ft'),
      footerNote: String(body.footerNote || ''),
    }

    const doc = await SiteSettingsModel.findOneAndUpdate(
      { key: 'main' },
      { $set: update },
      { returnDocument: 'after', upsert: true }
    ).lean()

    return NextResponse.json({ ok: true, data: doc })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to save settings' },
      { status: 500 }
    )
  }
}
