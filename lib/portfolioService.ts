import { connectDB, isMongoConfigured } from './db'
import {
  DEFAULT_SETTINGS,
  DEFAULT_EXPERTISE,
  DEFAULT_EXPERIENCES,
  DEFAULT_EDUCATION,
  DEFAULT_COMPETENCIES,
  DB_NAME,
  getFallbackPortfolio,
} from './defaultData'
import {
  SiteSettingsModel,
  ExpertiseModel,
  ExperienceModel,
  EducationModel,
  CompetencyModel,
} from '@/models/Portfolio'
import type {
  PortfolioData,
  SiteSettings,
  ExpertiseItem,
  ExperienceItem,
  EducationItem,
  CompetencyItem,
} from '@/types/portfolio'

declare global {
  var __vnSeedPromise: Promise<{ seeded: boolean }> | undefined
}

function serializeDoc<T>(doc: Record<string, unknown>): T {
  return JSON.parse(JSON.stringify(doc)) as T
}

async function runSeedOnce(force: boolean): Promise<{ seeded: boolean }> {
  await connectDB()

  let seeded = false

  if (force) {
    await Promise.all([
      SiteSettingsModel.deleteMany({}),
      ExpertiseModel.deleteMany({}),
      ExperienceModel.deleteMany({}),
      EducationModel.deleteMany({}),
      CompetencyModel.deleteMany({}),
    ])
  }

  const settingsCount = await SiteSettingsModel.countDocuments()
  if (settingsCount === 0) {
    await SiteSettingsModel.updateOne(
      { key: 'main' },
      { $setOnInsert: { key: 'main', ...DEFAULT_SETTINGS } },
      { upsert: true }
    )
    seeded = true
  }

  const expertiseCount = await ExpertiseModel.countDocuments()
  if (expertiseCount === 0) {
    await ExpertiseModel.insertMany(DEFAULT_EXPERTISE)
    seeded = true
  }

  const expCount = await ExperienceModel.countDocuments()
  if (expCount === 0) {
    await ExperienceModel.insertMany(DEFAULT_EXPERIENCES)
    seeded = true
  }

  const eduCount = await EducationModel.countDocuments()
  if (eduCount === 0) {
    await EducationModel.insertMany(DEFAULT_EDUCATION)
    seeded = true
  }

  const compCount = await CompetencyModel.countDocuments()
  if (compCount === 0) {
    await CompetencyModel.insertMany(DEFAULT_COMPETENCIES)
    seeded = true
  }

  return { seeded }
}

/**
 * Seeds MongoDB collections from Vishavnath's resume defaults if they are empty.
 * Uses a global lock so concurrent SSR requests never insert duplicates.
 */
export async function seedPortfolioIfEmpty(force = false): Promise<{ seeded: boolean }> {
  if (!force && global.__vnSeedPromise) {
    return global.__vnSeedPromise
  }

  const job = runSeedOnce(force).finally(() => {
    if (!force) {
      global.__vnSeedPromise = undefined
    }
  })

  if (!force) {
    global.__vnSeedPromise = job
  }

  return job
}

/**
 * Fetches full portfolio data from MongoDB with lock-safe auto-seeding and graceful fallback.
 */
export async function getPortfolioData(): Promise<PortfolioData> {
  const dbConfigured = isMongoConfigured()
  if (!dbConfigured) {
    return getFallbackPortfolio(
      'Set your MongoDB Atlas password in .env.local (replace <db_password>) to enable live MongoDB storage.',
      false
    )
  }

  try {
    await connectDB()
    await seedPortfolioIfEmpty(false)

    const [settingsDoc, expertiseDocs, experienceDocs, educationDocs, competencyDocs] =
      await Promise.all([
        SiteSettingsModel.findOne({ key: 'main' }).lean(),
        ExpertiseModel.find().sort({ order: 1, createdAt: 1 }).lean(),
        ExperienceModel.find().sort({ order: 1, createdAt: 1 }).lean(),
        EducationModel.find().sort({ order: 1, createdAt: 1 }).lean(),
        CompetencyModel.find().sort({ order: 1, createdAt: 1 }).lean(),
      ])

    const rawSettings = settingsDoc
      ? serializeDoc<Partial<SiteSettings>>(settingsDoc)
      : DEFAULT_SETTINGS

    const mergedSettings: SiteSettings = {
      ...DEFAULT_SETTINGS,
      ...rawSettings,
      defaultTheme: rawSettings.defaultTheme === 'dark' ? 'dark' : 'light',
      resumeUrl: rawSettings.resumeUrl || '',
      resumeLabel: rawSettings.resumeLabel || 'Download Resume',
      resumeFileName: rawSettings.resumeFileName || '',
      socialLinks: Array.isArray(rawSettings.socialLinks) ? rawSettings.socialLinks : [],
      navLinks:
        Array.isArray(rawSettings.navLinks) && rawSettings.navLinks.length > 0
          ? rawSettings.navLinks
          : DEFAULT_SETTINGS.navLinks,
      navCtaLabel: rawSettings.navCtaLabel || DEFAULT_SETTINGS.navCtaLabel,
      navCtaHref: rawSettings.navCtaHref || DEFAULT_SETTINGS.navCtaHref,
      footerLinks:
        Array.isArray(rawSettings.footerLinks) && rawSettings.footerLinks.length > 0
          ? rawSettings.footerLinks
          : DEFAULT_SETTINGS.footerLinks,
      personalDetails: {
        ...DEFAULT_SETTINGS.personalDetails,
        ...(rawSettings.personalDetails || {}),
      },
    }

    return {
      settings: mergedSettings,
      expertise: expertiseDocs.map((d) => serializeDoc<ExpertiseItem>(d)),
      experiences: experienceDocs.map((d) => serializeDoc<ExperienceItem>(d)),
      education: educationDocs.map((d) => serializeDoc<EducationItem>(d)),
      competencies: competencyDocs.map((d) => serializeDoc<CompetencyItem>(d)),
      meta: {
        source: 'mongodb',
        dbName: DB_NAME,
        dbConfigured: true,
      },
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to connect to MongoDB'
    console.error('[portfolioService] MongoDB fallback activated:', message)
    return getFallbackPortfolio(message, true)
  }
}
