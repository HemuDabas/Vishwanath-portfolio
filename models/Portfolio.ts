import mongoose, { Schema, type Model } from 'mongoose'

// 1. Site Settings (singleton document for Hero, Profile, About, Personal Details, Contact, SEO)
const StatSchema = new Schema(
  {
    value: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
  },
  { _id: false }
)

const NavLinkSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    external: { type: Boolean, default: false },
  },
  { _id: false }
)

const SocialLinkSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    platform: {
      type: String,
      enum: [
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
      ],
      default: 'linkedin',
    },
    label: { type: String, default: '', trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }
)

const SiteSettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true, index: true },
    defaultTheme: { type: String, enum: ['light', 'dark'], default: 'light' },
    siteTitle: { type: String, required: true },
    siteDescription: { type: String, required: true },
    brandName: { type: String, required: true },
    location: { type: String, required: true },
    heroEyebrow: { type: String, default: '' },
    heroName: { type: String, required: true },
    heroRoleLine1: { type: String, default: '' },
    heroRoleLine2: { type: String, default: '' },
    heroTagline: { type: String, default: '' },
    heroSummaryHtml: { type: String, default: '' },
    heroPrimaryCtaLabel: { type: String, default: 'Get in touch' },
    heroPrimaryCtaHref: { type: String, default: '#contact' },
    heroSecondaryCtaLabel: { type: String, default: 'Explore journey' },
    heroSecondaryCtaHref: { type: String, default: '#expertise' },
    stats: { type: [StatSchema], default: [] },
    aboutEyebrow: { type: String, default: '04 / About me' },
    aboutHeading: { type: String, default: 'Behind the work' },
    aboutHtml: { type: String, default: '' },
    showPersonalDetails: { type: Boolean, default: true },
    personalDetails: {
      fullName: { type: String, default: '' },
      dateOfBirth: { type: String, default: '' },
      fatherName: { type: String, default: '' },
      maritalStatus: { type: String, default: '' },
      permanentAddress: { type: String, default: '' },
      languages: { type: String, default: '' },
    },
    contactEyebrow: { type: String, default: '05 / Contact' },
    contactHeading: { type: String, default: 'Let’s talk search' },
    contactSubtextHtml: { type: String, default: '' },
    email: { type: String, required: true },
    phonePrimary: { type: String, default: '' },
    phoneSecondary: { type: String, default: '' },
    website: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    resumeLabel: { type: String, default: 'Download Resume' },
    resumeFileName: { type: String, default: '' },
    socialLinks: { type: [SocialLinkSchema], default: [] },
    navLinks: { type: [NavLinkSchema], default: [] },
    navCtaLabel: { type: String, default: 'Let’s talk' },
    navCtaHref: { type: String, default: '#contact' },
    footerLinks: { type: [NavLinkSchema], default: [] },
    footerNote: { type: String, default: '' },
  },
  { timestamps: true, collection: 'site_settings' }
)

// 2. Expertise / Services
const ExpertiseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    descriptionHtml: { type: String, default: '' },
    icon: {
      type: String,
      enum: ['technical', 'ai', 'local', 'paid', 'b2b', 'analytics', 'content', 'creative', 'globe', 'trending'],
      default: 'technical',
    },
    tags: { type: [String], default: [] },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true, collection: 'expertise' }
)

// 3. Work Experience
const ExperienceSchema = new Schema(
  {
    period: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    logoUrl: { type: String, default: '', trim: true },
    location: { type: String, default: 'India', trim: true },
    summaryHtml: { type: String, default: '' },
    highlightsHtml: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true, collection: 'experiences' }
)

// 4. Education
const EducationSchema = new Schema(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    detailHtml: { type: String, default: '' },
    badge: { type: String, default: 'Qualification', trim: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true, collection: 'education' }
)

// 5. Technical Core Competencies
const CompetencySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'Core SEO', trim: true },
    logoUrl: { type: String, default: '', trim: true },
    icon: { type: String, default: 'auto', trim: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true, collection: 'competencies' }
)

// 6. Contact Form Inquiries / Leads
const InquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, default: '', trim: true },
    company: { type: String, default: '', trim: true },
    service: { type: String, default: 'SEO & Digital Growth', trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['new', 'read', 'replied'], default: 'new', index: true },
  },
  { timestamps: true, collection: 'inquiries' }
)

// 7. Admin User
const AdminUserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: 'Vishavnath', trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, default: 'admin' },
  },
  { timestamps: true, collection: 'admin_users' }
)

// 8. Uploaded Resume File (stored in MongoDB so uploads persist across serverless/restarts)
const ResumeFileSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true, index: true },
    fileName: { type: String, required: true, trim: true },
    contentType: { type: String, required: true, trim: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true, collection: 'resume_files' }
)

// 9. Uploaded Logos (Experience & Skills icons stored in MongoDB)
const MediaFileSchema = new Schema(
  {
    fileName: { type: String, required: true, trim: true },
    contentType: { type: String, required: true, trim: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true, collection: 'media_files' }
)

export const SiteSettingsModel: Model<Record<string, unknown>> =
  mongoose.models.SiteSettings || mongoose.model('SiteSettings', SiteSettingsSchema)

export const ExpertiseModel: Model<Record<string, unknown>> =
  mongoose.models.Expertise || mongoose.model('Expertise', ExpertiseSchema)

export const ExperienceModel: Model<Record<string, unknown>> =
  mongoose.models.Experience || mongoose.model('Experience', ExperienceSchema)

export const EducationModel: Model<Record<string, unknown>> =
  mongoose.models.Education || mongoose.model('Education', EducationSchema)

export const CompetencyModel: Model<Record<string, unknown>> =
  mongoose.models.Competency || mongoose.model('Competency', CompetencySchema)

export const InquiryModel: Model<Record<string, unknown>> =
  mongoose.models.Inquiry || mongoose.model('Inquiry', InquirySchema)

export const AdminUserModel: Model<Record<string, unknown>> =
  mongoose.models.AdminUser || mongoose.model('AdminUser', AdminUserSchema)

export const ResumeFileModel: Model<Record<string, unknown>> =
  mongoose.models.ResumeFile || mongoose.model('ResumeFile', ResumeFileSchema)

export const MediaFileModel: Model<Record<string, unknown>> =
  mongoose.models.MediaFile || mongoose.model('MediaFile', MediaFileSchema)
