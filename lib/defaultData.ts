import type {
  SiteSettings,
  ExpertiseItem,
  ExperienceItem,
  EducationItem,
  CompetencyItem,
  PortfolioData,
} from '@/types/portfolio'

export const DB_NAME = process.env.MONGODB_DB || 'vishavnath_portfolio'

export const DEFAULT_SETTINGS: SiteSettings = {
  defaultTheme: 'light',
  siteTitle: 'Vishavnath | Digital Marketing Head & SEO Specialist',
  siteDescription:
    'Explore Vishavnath’s work in technical SEO, AEO & GEO AI search, local visibility, paid ads, and B2B lead generation in New Delhi.',
  brandName: 'Vishavnath',
  location: 'New Delhi, India',
  heroEyebrow: 'New Delhi, India · Driving Online Growth',
  heroName: 'Vishavnath',
  heroRoleLine1: 'Digital Marketing Head',
  heroRoleLine2: '& SEO Specialist',
  heroTagline: 'Driving Online Growth Through SEO and Digital Marketing',
  heroSummaryHtml:
    '<p>Experienced <mark>SEO &amp; Digital Marketing</mark> Executive with <mark>8+ years</mark> of expertise in improving website rankings, driving organic traffic, and managing complete SEO, <mark>AEO</mark>, and <mark>GEO</mark> campaigns focused on measurable growth.</p>',
  heroPrimaryCtaLabel: 'Get in touch',
  heroPrimaryCtaHref: '#contact',
  heroSecondaryCtaLabel: 'Explore journey',
  heroSecondaryCtaHref: '#expertise',
  stats: [
    { value: '8+', label: 'Years in SEO & Digital Growth' },
    { value: '6', label: 'Companies Led & Scaled' },
    { value: '2014', label: 'Started in Marketing' },
    { value: '15+', label: 'Core Competencies' },
  ],
  aboutEyebrow: '04 / About me',
  aboutHeading: 'Behind the work',
  aboutHtml:
    '<p>Experienced <strong>SEO &amp; Digital Marketing Executive</strong> with <mark>8+ years</mark> of expertise in improving website rankings, driving organic traffic, and managing complete SEO campaigns. Focused on delivering <strong>measurable online growth</strong> and performance-based results.</p><p>I started in <strong>2014</strong> writing posts and researching keywords. Today I lead digital marketing at <strong>Kesya International Pvt. Ltd.</strong> in New Delhi—bridging <mark>Technical SEO</mark>, <mark>AEO</mark>, <mark>GEO</mark>, paid acquisition, and B2B lead pipelines. I still begin every strategy with one question: <em>what would a customer type when they are ready to buy?</em></p>',
  showPersonalDetails: true,
  personalDetails: {
    fullName: 'VISHAVNATH',
    dateOfBirth: '16/01/1992',
    fatherName: 'ARJUN PRASAD',
    maritalStatus: 'MARRIED',
    permanentAddress: 'D-134 RAGHUBIR NAGAR, NEW DELHI - 110027',
    languages: 'ENGLISH, HINDI',
  },
  contactEyebrow: '05 / Contact',
  contactHeading: 'Let’s talk search',
  contactSubtextHtml:
    '<p>Available for digital marketing leadership, <mark>SEO / AEO / GEO</mark> audits, local visibility scaling, and performance-driven <mark>B2B lead generation</mark>.</p>',
  email: 'Vishwnath0007@gmail.com',
  phonePrimary: '+91 88007 06930',
  phoneSecondary: '+91 85879 74743',
  website: 'https://www.vasboost.com',
  resumeUrl: '',
  resumeLabel: 'Download Resume',
  resumeFileName: '',
  socialLinks: [],
  navLinks: [
    { id: 'nav-home', label: 'Home', href: '#home', external: false },
    { id: 'nav-expertise', label: 'Expertise', href: '#expertise', external: false },
    { id: 'nav-experience', label: 'Experience', href: '#experience', external: false },
    { id: 'nav-skills', label: 'Skills', href: '#skills', external: false },
    { id: 'nav-about', label: 'About', href: '#about', external: false },
  ],
  navCtaLabel: 'Let’s talk',
  navCtaHref: '#contact',
  footerLinks: [
    { id: 'ft-home', label: 'Home', href: '#home', external: false },
    { id: 'ft-expertise', label: 'Expertise', href: '#expertise', external: false },
    { id: 'ft-experience', label: 'Experience', href: '#experience', external: false },
    { id: 'ft-skills', label: 'Education & Skills', href: '#skills', external: false },
    { id: 'ft-about', label: 'About', href: '#about', external: false },
    { id: 'ft-contact', label: 'Contact', href: '#contact', external: false },
  ],
  footerNote: 'Vishavnath · Digital Marketing Head & SEO Specialist · New Delhi',
}

export const DEFAULT_EXPERTISE: ExpertiseItem[] = [
  {
    title: 'Technical SEO & Audits',
    descriptionHtml:
      '<p>Full-stack crawling, indexing, site architecture, and <mark>Core Web Vitals</mark> audits to remove bottlenecks holding back organic search rankings.</p>',
    icon: 'technical',
    tags: ['Technical SEO', 'Core Web Vitals', 'Site Audits'],
    order: 0,
  },
  {
    title: 'AI Search · AEO & GEO',
    descriptionHtml:
      '<p>Turning buyer intent into structured, authoritative pages engineered for organic search, <mark>AEO</mark> (Answer Engines), and <mark>GEO</mark> (ChatGPT, Gemini &amp; AI Overviews).</p>',
    icon: 'ai',
    tags: ['AEO', 'GEO', 'ChatGPT & Gemini'],
    order: 1,
  },
  {
    title: 'Local SEO & GBP',
    descriptionHtml:
      '<p>Complete <mark>Google Business Profile</mark> management, citation accuracy, and hyper-local rank tracking so high-intent nearby customers find you first.</p>',
    icon: 'local',
    tags: ['GBP / GMB', 'Local SEO', 'Rank Tracking'],
    order: 2,
  },
  {
    title: 'Paid Acquisition',
    descriptionHtml:
      '<p>ROI-focused <mark>Google Ads</mark> and <mark>Meta Ads</mark> campaigns refined with real conversion signals to scale qualified leads efficiently.</p>',
    icon: 'paid',
    tags: ['Google Ads', 'Meta Ads', 'Lead Gen'],
    order: 3,
  },
  {
    title: 'B2B Lead Generation',
    descriptionHtml:
      '<p>Optimising high-converting B2B storefronts and inbound pipelines on <mark>IndiaMART</mark>, <mark>TradeIndia</mark>, and <mark>Justdial</mark> to connect brands with buyers.</p>',
    icon: 'b2b',
    tags: ['IndiaMART', 'TradeIndia', 'Justdial'],
    order: 4,
  },
  {
    title: 'Analytics & Creatives',
    descriptionHtml:
      '<p>Data storytelling via <mark>GA4</mark> and <mark>Search Console</mark>, paired with marketing creatives crafted in Canva, Photoshop, CorelDRAW, and video editing tools.</p>',
    icon: 'analytics',
    tags: ['GA4', 'Search Console', 'Canva & Photoshop'],
    order: 5,
  },
]

export const DEFAULT_EXPERIENCES: ExperienceItem[] = [
  {
    period: '2026 — Present',
    company: 'Kesya International Pvt. Ltd.',
    role: 'Digital Marketing Head & SEO Specialist',
    location: 'New Delhi, India',
    summaryHtml:
      '<p>Leading end-to-end organic growth, <mark>SEO, AEO &amp; GEO</mark> strategies, AI-assisted content systems, and performance marketing across Google &amp; Meta Ads.</p>',
    highlightsHtml:
      '<ul><li>Managing <strong>SEO, AEO, GEO</strong>, and full-funnel digital marketing campaigns.</li><li>Conducting keyword research, competitor analysis, and <strong>technical SEO audits</strong>.</li><li>Optimizing On-Page SEO, Local SEO, <mark>GBP</mark>, and <mark>Core Web Vitals</mark>.</li><li>Improving AI search visibility through <strong>AEO and GEO</strong> strategies.</li><li>Tracking performance using <mark>Google Analytics 4 (GA4)</mark> and Search Console.</li><li>Creating AI-assisted SEO content using <strong>ChatGPT and Gemini</strong>.</li><li>Managing <mark>Google Ads and Meta Ads</mark> for qualified lead generation.</li><li>Improving organic traffic, rankings, and conversions through SEO strategies.</li></ul>',
    order: 0,
  },
  {
    period: '2023 — 2026',
    company: 'Voltriq India Private Limited',
    role: 'Digital Marketing Head & SEO Specialist',
    location: 'India',
    summaryHtml:
      '<p>Directed complete SEO, local search, <mark>GMB</mark> optimization, and B2B lead generation funnels via IndiaMART and TradeIndia.</p>',
    highlightsHtml:
      '<ul><li>Managing end-to-end <strong>SEO and digital marketing</strong> activities.</li><li>Conducting keyword research, competitor analysis, and SEO audits.</li><li>Handling technical SEO, <mark>Google My Business (GMB)</mark>, and local SEO.</li><li>Working on lead generation through <mark>IndiaMART and TradeIndia</mark>.</li><li>Monitoring <mark>Google Analytics</mark>, Search Console, and ranking reports.</li><li>Improving organic traffic, visibility, and lead conversion.</li></ul>',
    order: 1,
  },
  {
    period: '2023 — 2023',
    company: 'DeNovoIndia',
    role: 'SEO Executive',
    location: 'India',
    summaryHtml:
      '<p>Executed targeted organic search and <mark>Google My Business</mark> optimisation initiatives with consistent ranking performance reporting.</p>',
    highlightsHtml:
      '<ul><li>Executed SEO strategies to improve search engine rankings.</li><li>Worked on <strong>local SEO</strong> and <mark>Google My Business</mark> optimization.</li><li>Regular reporting and performance tracking.</li></ul>',
    order: 2,
  },
  {
    period: '2019 — 2022',
    company: 'Graphic4You',
    role: 'SEO Executive',
    location: 'India',
    summaryHtml:
      '<p>Scaled search visibility across diverse client industries through combined on-page, off-page, and technical audit workflows.</p>',
    highlightsHtml:
      '<ul><li>Handled multiple client websites from different industries.</li><li>Implemented <strong>on-page and off-page SEO</strong> strategies.</li><li>Improved keyword rankings and organic traffic.</li><li>Performed <strong>SEO audits</strong> and competitor research.</li></ul>',
    order: 3,
  },
  {
    period: '2018 — 2019',
    company: 'Digital Web Experts',
    role: 'SEO Executive',
    location: 'India',
    summaryHtml:
      '<p>Managed full SEO operations, keyword intelligence, and <mark>Google Analytics</mark> traffic reporting for multiple client sites.</p>',
    highlightsHtml:
      '<ul><li>Managed complete SEO activities for multiple websites.</li><li>Conducted keyword research and competitor analysis.</li><li>Monitored rankings and prepared <strong>SEO performance reports</strong>.</li><li>Worked on <mark>Google Analytics</mark> and traffic analysis.</li></ul>',
    order: 4,
  },
  {
    period: '2014 — 2017',
    company: 'iTech Creators',
    role: 'Marketing Executive (SEO & SMO)',
    location: 'India',
    summaryHtml:
      '<p>Launched career in digital marketing, building foundational mastery across <mark>SEO &amp; SMO</mark>, content publishing, and search visibility.</p>',
    highlightsHtml:
      '<ul><li>Started professional career in <strong>SEO &amp; Digital Marketing</strong>.</li><li>Performed keyword research, on-page and off-page SEO activities.</li><li>Directory submission, social bookmarking, article and blog posting.</li><li>Improved website visibility and organic search rankings.</li></ul>',
    order: 5,
  },
]

export const DEFAULT_EDUCATION: EducationItem[] = [
  {
    degree: 'Graduation (B.A Program)',
    institution: 'Delhi University',
    detailHtml: '<p>Bachelor of Arts Programme — foundation in communication, strategy, and analytical writing.</p>',
    badge: 'Degree',
    order: 0,
  },
  {
    degree: '2 Years Advance Diploma in Computer Business Application',
    institution: 'IICT',
    detailHtml: '<p>Two-year advanced diploma focused on computing fundamentals and modern business applications.</p>',
    badge: 'Diploma · 2 Years',
    order: 1,
  },
  {
    degree: '12th Passed',
    institution: 'C.B.S.E.',
    detailHtml: '<p>Senior Secondary School Examination completed under Central Board of Secondary Education.</p>',
    badge: 'Senior Sec.',
    order: 2,
  },
  {
    degree: '10th Passed',
    institution: 'C.B.S.E.',
    detailHtml: '<p>Secondary School Examination completed under Central Board of Secondary Education.</p>',
    badge: 'Secondary',
    order: 3,
  },
]

export const DEFAULT_COMPETENCIES: CompetencyItem[] = [
  { name: 'Search Engine Optimization (SEO)', category: 'Search & SEO', order: 0 },
  { name: 'On-Page SEO & Off-Page SEO', category: 'Search & SEO', order: 1 },
  { name: 'Technical SEO & Website Audit', category: 'Search & SEO', order: 2 },
  { name: 'Keyword Research & Competitor Analysis', category: 'Search & SEO', order: 3 },
  { name: 'Content Optimization & SEO Strategy', category: 'Search & SEO', order: 4 },
  { name: 'Link Building & Backlink Management', category: 'Search & SEO', order: 5 },
  { name: 'AI-Assisted SEO & Content Optimization (ChatGPT, Gemini)', category: 'AI & Modern Search', order: 6 },
  { name: 'Google Business Profile (GBP) Management', category: 'Local & Growth', order: 7 },
  { name: 'Local SEO & Rank Tracking', category: 'Local & Growth', order: 8 },
  { name: 'B2B Lead Generation (IndiaMART, TradeIndia & Justdial Management)', category: 'Local & Growth', order: 9 },
  { name: 'Social Media Optimization (SMO)', category: 'Local & Growth', order: 10 },
  { name: 'Google Analytics 4 (GA4) & Google Search Console', category: 'Analytics', order: 11 },
  { name: 'Performance Reporting & Website Analysis', category: 'Analytics', order: 12 },
  { name: 'Graphic Designing (Canva, Adobe Photoshop, CorelDRAW)', category: 'Creative & Media', order: 13 },
  { name: 'Basic Video Editing & Marketing Creatives', category: 'Creative & Media', order: 14 },
]

export function getFallbackPortfolio(reason?: string, dbConfigured = false): PortfolioData {
  return {
    settings: DEFAULT_SETTINGS,
    expertise: DEFAULT_EXPERTISE,
    experiences: DEFAULT_EXPERIENCES,
    education: DEFAULT_EDUCATION,
    competencies: DEFAULT_COMPETENCIES,
    meta: {
      source: 'fallback',
      dbName: DB_NAME,
      dbConfigured,
      dbError: reason,
    },
  }
}
