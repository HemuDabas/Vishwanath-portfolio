export type ThemeMode = 'light' | 'dark'

export type SocialPlatformKey =
  | 'linkedin'
  | 'instagram'
  | 'twitter'
  | 'facebook'
  | 'youtube'
  | 'github'
  | 'whatsapp'
  | 'telegram'
  | 'medium'
  | 'behance'
  | 'dribbble'
  | 'pinterest'
  | 'threads'
  | 'website'

export interface SocialLinkItem {
  id: string
  platform: SocialPlatformKey
  label: string
  url: string
}

export interface StatItem {
  value: string
  label: string
}

export interface NavLinkItem {
  id: string
  label: string
  href: string
  external?: boolean
}

export interface SiteSettings {
  _id?: string
  defaultTheme: ThemeMode
  siteTitle: string
  siteDescription: string
  brandName: string
  location: string
  heroEyebrow: string
  heroName: string
  heroRoleLine1: string
  heroRoleLine2: string
  heroTagline: string
  heroSummaryHtml: string
  heroPrimaryCtaLabel: string
  heroPrimaryCtaHref: string
  heroSecondaryCtaLabel: string
  heroSecondaryCtaHref: string
  stats: StatItem[]
  aboutEyebrow: string
  aboutHeading: string
  aboutHtml: string
  showPersonalDetails: boolean
  personalDetails: {
    fullName: string
    dateOfBirth: string
    fatherName: string
    maritalStatus: string
    permanentAddress: string
    languages: string
  }
  contactEyebrow: string
  contactHeading: string
  contactSubtextHtml: string
  email: string
  phonePrimary: string
  phoneSecondary: string
  website: string
  resumeUrl: string
  resumeLabel: string
  resumeFileName: string
  socialLinks: SocialLinkItem[]
  navLinks: NavLinkItem[]
  navCtaLabel: string
  navCtaHref: string
  footerLinks: NavLinkItem[]
  footerNote: string
  updatedAt?: string
}

export type ExpertiseIconKey =
  | 'technical'
  | 'ai'
  | 'local'
  | 'paid'
  | 'b2b'
  | 'analytics'
  | 'content'
  | 'creative'
  | 'globe'
  | 'trending'

export interface ExpertiseItem {
  _id?: string
  title: string
  descriptionHtml: string
  icon: ExpertiseIconKey
  tags: string[]
  order: number
}

export interface ExperienceItem {
  _id?: string
  period: string
  company: string
  role: string
  logoUrl?: string
  summaryHtml: string
  highlightsHtml: string
  location?: string
  order: number
}

export interface EducationItem {
  _id?: string
  degree: string
  institution: string
  detailHtml: string
  badge: string
  order: number
}

export interface CompetencyItem {
  _id?: string
  name: string
  category: string
  logoUrl?: string
  icon?: string
  order: number
}

export interface InquiryItem {
  _id?: string
  name: string
  email: string
  phone?: string
  company?: string
  service?: string
  message: string
  status: 'new' | 'read' | 'replied'
  createdAt?: string
}

export interface PortfolioData {
  settings: SiteSettings
  expertise: ExpertiseItem[]
  experiences: ExperienceItem[]
  education: EducationItem[]
  competencies: CompetencyItem[]
  meta: {
    source: 'mongodb' | 'fallback'
    dbName: string
    dbConfigured: boolean
    dbError?: string
  }
}
