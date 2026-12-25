import { NextResponse } from 'next/server'
import { getEnvAdminPasswordHash, getSession } from '@/lib/auth'
import { connectDB, isMongoConfigured } from '@/lib/db'
import { DB_NAME } from '@/lib/defaultData'
import {
  AdminUserModel,
  ExpertiseModel,
  ExperienceModel,
  EducationModel,
  CompetencyModel,
  InquiryModel,
} from '@/models/Portfolio'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getSession()
  const dbConfigured = isMongoConfigured()
  const hasEnvAdmin = Boolean(getEnvAdminPasswordHash())

  if (!dbConfigured) {
    return NextResponse.json({
      dbConfigured: false,
      dbConnected: false,
      dbName: DB_NAME,
      needsSetup: false,
      canLoginPreview: hasEnvAdmin,
      session,
      dbError: 'Replace <db_password> in .env.local with your MongoDB Atlas password to persist edits.',
    })
  }

  try {
    await connectDB()
    const [adminCount, expertiseCount, expCount, eduCount, compCount, inquiryCount, newInquiryCount] =
      await Promise.all([
        AdminUserModel.countDocuments(),
        ExpertiseModel.countDocuments(),
        ExperienceModel.countDocuments(),
        EducationModel.countDocuments(),
        CompetencyModel.countDocuments(),
        InquiryModel.countDocuments(),
        InquiryModel.countDocuments({ status: 'new' }),
      ])

    return NextResponse.json({
      dbConfigured: true,
      dbConnected: true,
      dbName: DB_NAME,
      needsSetup: adminCount === 0 && !hasEnvAdmin,
      canLoginPreview: false,
      session,
      counts: {
        expertise: expertiseCount,
        experiences: expCount,
        education: eduCount,
        competencies: compCount,
        inquiries: inquiryCount,
        newInquiries: newInquiryCount,
      },
    })
  } catch (err) {
    return NextResponse.json({
      dbConfigured: true,
      dbConnected: false,
      dbName: DB_NAME,
      needsSetup: false,
      canLoginPreview: hasEnvAdmin,
      session,
      dbError: err instanceof Error ? err.message : 'Unable to connect to MongoDB Atlas',
    })
  }
}
