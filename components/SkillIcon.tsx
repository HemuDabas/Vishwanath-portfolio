'use client'

export type SkillIconKey =
  | 'auto'
  | 'seo'
  | 'onpage'
  | 'technical'
  | 'keyword'
  | 'content'
  | 'backlink'
  | 'ai'
  | 'chatgpt'
  | 'gemini'
  | 'gbp'
  | 'local'
  | 'b2b'
  | 'smo'
  | 'ga4'
  | 'gsc'
  | 'reporting'
  | 'design'
  | 'canva'
  | 'photoshop'
  | 'coreldraw'
  | 'video'
  | 'googleads'
  | 'meta'
  | 'semrush'
  | 'ahrefs'
  | 'wordpress'
  | 'excel'

export const SKILL_ICON_OPTIONS: { value: SkillIconKey; label: string }[] = [
  { value: 'auto', label: 'Auto-detect from name' },
  { value: 'seo', label: 'SEO (Blue/Green)' },
  { value: 'onpage', label: 'On-Page / Off-Page SEO' },
  { value: 'technical', label: 'Technical SEO Audit' },
  { value: 'keyword', label: 'Keyword Research / Target' },
  { value: 'content', label: 'Content Optimization' },
  { value: 'backlink', label: 'Link Building / Backlinks' },
  { value: 'ai', label: 'AI Search (ChatGPT + Gemini)' },
  { value: 'chatgpt', label: 'ChatGPT / OpenAI' },
  { value: 'gemini', label: 'Google Gemini' },
  { value: 'gbp', label: 'Google Business Profile' },
  { value: 'local', label: 'Local SEO / Maps' },
  { value: 'b2b', label: 'B2B Lead Gen (IndiaMART)' },
  { value: 'smo', label: 'Social Media (SMO)' },
  { value: 'ga4', label: 'Google Analytics 4 (GA4)' },
  { value: 'gsc', label: 'Google Search Console' },
  { value: 'reporting', label: 'Performance Reporting' },
  { value: 'design', label: 'Graphic Design Suite' },
  { value: 'canva', label: 'Canva' },
  { value: 'photoshop', label: 'Adobe Photoshop (Ps)' },
  { value: 'coreldraw', label: 'CorelDRAW' },
  { value: 'video', label: 'Video Editing' },
  { value: 'googleads', label: 'Google Ads' },
  { value: 'meta', label: 'Meta Ads' },
  { value: 'semrush', label: 'Semrush' },
  { value: 'ahrefs', label: 'Ahrefs' },
  { value: 'wordpress', label: 'WordPress' },
  { value: 'excel', label: 'Excel / Sheets' },
]

/**
 * Matches a competency title to its authentic true-color icon automatically.
 */
export function resolveSkillIconKey(
  name: string,
  explicit?: string
): Exclude<SkillIconKey, 'auto'> {
  if (explicit && explicit !== 'auto' && SKILL_ICON_OPTIONS.some((o) => o.value === explicit)) {
    return explicit as Exclude<SkillIconKey, 'auto'>
  }
  const n = (name || '').toLowerCase()
  if (/google analytics|ga4/.test(n)) return 'ga4'
  if (/search console|gsc/.test(n)) return 'gsc'
  if (/google business|gbp|gmb|my business/.test(n)) return 'gbp'
  if (/local seo|rank track|maps/.test(n)) return 'local'
  if (/chatgpt|openai/.test(n) && /gemini/.test(n)) return 'ai'
  if (/chatgpt|openai/.test(n)) return 'chatgpt'
  if (/gemini/.test(n)) return 'gemini'
  if (/\bai\b|aeo|geo|generative/.test(n)) return 'ai'
  if (/google ads|adwords|ppc/.test(n)) return 'googleads'
  if (/meta ads|facebook ads/.test(n)) return 'meta'
  if (/indiamart|tradeindia|justdial|b2b|lead gen/.test(n)) return 'b2b'
  if (/social media|\bsmo\b|\bsmm\b|instagram/.test(n)) return 'smo'
  if (/photoshop|\bps\b/.test(n) && !/canva/.test(n)) return 'photoshop'
  if (/coreldraw|corel/.test(n) && !/canva/.test(n)) return 'coreldraw'
  if (/canva/.test(n) && !/photoshop|corel/.test(n)) return 'canva'
  if (/graphic design|adobe|canva|photoshop|coreldraw/.test(n)) return 'design'
  if (/video edit|premiere|reel|youtube|creative/.test(n)) return 'video'
  if (/semrush/.test(n)) return 'semrush'
  if (/ahrefs/.test(n)) return 'ahrefs'
  if (/wordpress/.test(n)) return 'wordpress'
  if (/excel|sheets/.test(n)) return 'excel'
  if (/backlink|link build/.test(n)) return 'backlink'
  if (/keyword|competitor/.test(n)) return 'keyword'
  if (/technical seo|website audit|core web vitals|audit/.test(n)) return 'technical'
  if (/on-page|off-page/.test(n)) return 'onpage'
  if (/content|blog|copy/.test(n)) return 'content'
  if (/report|analysis|metric|data/.test(n)) return 'reporting'
  return 'seo'
}

export function SkillIcon({
  iconKey,
  name = '',
  size = 20,
}: {
  iconKey?: string
  name?: string
  size?: number
}) {
  const key = resolveSkillIconKey(name, iconKey)
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    className: 'skill-true-icon',
    'aria-hidden': true as const,
  }

  switch (key) {
    case 'ga4':
      return (
        <svg {...common} fill="none">
          <rect x="15.5" y="3" width="4.5" height="18" rx="2.25" fill="#F9AB00" />
          <rect x="9.75" y="9" width="4.5" height="12" rx="2.25" fill="#E37400" />
          <circle cx="6.25" cy="18.75" r="2.25" fill="#E37400" />
        </svg>
      )
    case 'gsc':
      return (
        <svg {...common} fill="none">
          <rect x="3" y="4" width="18" height="16" rx="3" fill="#E8F0FE" />
          <rect x="6" y="13" width="2.8" height="4.5" rx="1" fill="#34A853" />
          <rect x="10.6" y="10" width="2.8" height="7.5" rx="1" fill="#4285F4" />
          <rect x="15.2" y="7.5" width="2.8" height="10" rx="1" fill="#FBBC04" />
        </svg>
      )
    case 'gbp':
      return (
        <svg {...common} fill="none">
          <path d="M12 2.5C7.86 2.5 4.5 5.8 4.5 9.9c0 5.35 7.5 11.6 7.5 11.6s7.5-6.25 7.5-11.6c0-4.1-3.36-7.4-7.5-7.4z" fill="#EA4335" />
          <path d="M12 2.5c-4.14 0-7.5 3.3-7.5 7.4 0 1.4.4 2.75 1.05 4L12 9.9V2.5z" fill="#4285F4" />
          <path d="M12 9.9l6.45 4c.65-1.25 1.05-2.6 1.05-4 0-4.1-3.36-7.4-7.5-7.4V9.9z" fill="#34A853" />
          <circle cx="12" cy="9.9" r="3" fill="#FBBC04" />
        </svg>
      )
    case 'local':
      return (
        <svg {...common} fill="none">
          <path d="M12 2.5c-4 0-7.2 3.1-7.2 7 0 5.1 7.2 12 7.2 12s7.2-6.9 7.2-12c0-3.9-3.2-7-7.2-7z" fill="#EA4335" />
          <circle cx="12" cy="9.5" r="2.8" fill="#FFFFFF" />
          <circle cx="12" cy="9.5" r="1.4" fill="#FBBC04" />
        </svg>
      )
    case 'ai':
      return (
        <svg {...common} fill="none">
          <defs>
            <linearGradient id="vn-ai-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4285F4" />
              <stop offset="0.52" stopColor="#9B72CB" />
              <stop offset="1" stopColor="#10A37F" />
            </linearGradient>
          </defs>
          <path d="M12 2.2c.4 5.1 4.7 9.4 9.8 9.8-5.1.4-9.4 4.7-9.8 9.8-.4-5.1-4.7-9.4-9.8-9.8 5.1-.4 9.4-4.7 9.8-9.8z" fill="url(#vn-ai-grad)" />
          <circle cx="19" cy="5" r="2" fill="#10A37F" />
        </svg>
      )
    case 'chatgpt':
      return (
        <svg {...common} fill="none">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#10A37F" />
          <path d="M12 6.5l4.5 2.6v5.8L12 17.5l-4.5-2.6V9.1L12 6.5z" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="1.8" fill="#FFFFFF" />
        </svg>
      )
    case 'gemini':
      return (
        <svg {...common} fill="none">
          <defs>
            <linearGradient id="vn-gem-grad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4285F4" />
              <stop offset="0.55" stopColor="#9B72CB" />
              <stop offset="1" stopColor="#D96570" />
            </linearGradient>
          </defs>
          <path d="M12 2c.5 5.4 4.6 9.5 10 10-5.4.5-9.5 4.6-10 10-.5-5.4-4.6-9.5-10-10 5.4-.5 9.5-4.6 10-10z" fill="url(#vn-gem-grad)" />
        </svg>
      )
    case 'googleads':
      return (
        <svg {...common} fill="none">
          <path d="M4.2 18.6l5.9-10.3a2.1 2.1 0 013.6 0l5.9 10.3a2.1 2.1 0 01-3.6 2.1l-4.1-7.1-4.1 7.1a2.1 2.1 0 01-3.6-2.1z" fill="#FBBC04" />
          <path d="M10.1 8.3l5.9 10.3a2.1 2.1 0 003.6-2.1L13.7 6.2a2.1 2.1 0 00-3.6 2.1z" fill="#4285F4" />
          <circle cx="6.1" cy="18.6" r="2.2" fill="#34A853" />
        </svg>
      )
    case 'meta':
      return (
        <svg {...common} fill="none">
          <path d="M4.5 14.5c0-3.1 1.6-6.2 3.8-6.2 2 0 3.2 2.4 3.7 3.7.5-1.3 1.7-3.7 3.7-3.7 2.2 0 3.8 3.1 3.8 6.2 0 1.9-1 3.2-2.4 3.2-1.8 0-3-1.9-5.1-5.2-2.1 3.3-3.3 5.2-5.1 5.2-1.4 0-2.4-1.3-2.4-3.2z" stroke="#0866FF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'photoshop':
      return (
        <svg {...common} fill="none">
          <rect x="2" y="2" width="20" height="20" rx="4.5" fill="#001E36" stroke="#31A8FF" strokeWidth="1.4" />
          <text x="12" y="16" textAnchor="middle" fill="#31A8FF" fontSize="10.5" fontWeight="800" fontFamily="system-ui, sans-serif">Ps</text>
        </svg>
      )
    case 'canva':
      return (
        <svg {...common} fill="none">
          <defs>
            <linearGradient id="vn-canva" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00C4CC" />
              <stop offset="1" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <circle cx="12" cy="12" r="10" fill="url(#vn-canva)" />
          <text x="12" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontStyle="italic" fontFamily="Georgia, serif">C</text>
        </svg>
      )
    case 'coreldraw':
      return (
        <svg {...common} fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#00A859" />
          <ellipse cx="12" cy="11.5" rx="4.6" ry="7.2" fill="#FFFFFF" fillOpacity="0.92" />
          <ellipse cx="12" cy="11.5" rx="2.1" ry="7.2" fill="#00A859" />
        </svg>
      )
    case 'design':
      return (
        <svg {...common} fill="none">
          <circle cx="8.5" cy="9" r="5" fill="#00C4CC" />
          <circle cx="15.5" cy="9" r="5" fill="#FF3366" fillOpacity="0.9" />
          <circle cx="12" cy="15.5" r="5" fill="#7D2AE8" fillOpacity="0.92" />
        </svg>
      )
    case 'video':
      return (
        <svg {...common} fill="none">
          <rect x="2.5" y="4" width="19" height="16" rx="4.5" fill="#E11D48" />
          <path d="M10 8.5l6 3.5-6 3.5V8.5z" fill="#FFFFFF" />
        </svg>
      )
    case 'smo':
      return (
        <svg {...common} fill="none">
          <defs>
            <linearGradient id="vn-smo" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F58529" />
              <stop offset="0.45" stopColor="#DD2A7B" />
              <stop offset="1" stopColor="#515BD4" />
            </linearGradient>
          </defs>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="url(#vn-smo)" />
          <circle cx="12" cy="12" r="4.2" stroke="#FFFFFF" strokeWidth="1.9" />
          <circle cx="17.2" cy="6.8" r="1.2" fill="#FFFFFF" />
        </svg>
      )
    case 'b2b':
      return (
        <svg {...common} fill="none">
          <rect x="2.5" y="3" width="19" height="18" rx="4.5" fill="#FF6B00" />
          <path d="M7.5 15.5l3.2-3.2 2.4 2.4 4-4.7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14.2 10h2.9v2.9" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'backlink':
      return (
        <svg {...common} fill="none">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#E0F2FE" />
          <path d="M9.8 14.2a3.3 3.3 0 010-4.7l1.8-1.8a3.3 3.3 0 014.7 4.7l-1 1" stroke="#0284C7" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M14.2 9.8a3.3 3.3 0 010 4.7l-1.8 1.8a3.3 3.3 0 01-4.7-4.7l1-1" stroke="#2563EB" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      )
    case 'keyword':
      return (
        <svg {...common} fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#FEE2E2" />
          <circle cx="12" cy="12" r="6.5" stroke="#EF4444" strokeWidth="2" />
          <circle cx="12" cy="12" r="2.8" fill="#F97316" />
        </svg>
      )
    case 'technical':
      return (
        <svg {...common} fill="none">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#FEF3C7" />
          <path d="M12 7.2a4.8 4.8 0 104.8 4.8A4.8 4.8 0 0012 7.2zm0 7.1a2.3 2.3 0 112.3-2.3A2.3 2.3 0 0112 14.3z" fill="#D97706" />
          <path d="M12 5v1.8M12 17.2V19M5 12h1.8M17.2 12H19" stroke="#B45309" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      )
    case 'onpage':
      return (
        <svg {...common} fill="none">
          <rect x="3.5" y="2.5" width="17" height="19" rx="3.5" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1.4" />
          <path d="M7.5 8h9M7.5 12h9M7.5 16h5.5" stroke="#4F46E5" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="17" cy="16.2" r="3" fill="#10B981" />
        </svg>
      )
    case 'content':
      return (
        <svg {...common} fill="none">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#F3E8FF" />
          <path d="M7 16.8l1.2-4.2 6.8-6.8a1.9 1.9 0 012.7 2.7l-6.8 6.8-3.9 1.5z" fill="#9333EA" />
        </svg>
      )
    case 'reporting':
      return (
        <svg {...common} fill="none">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#EFF6FF" />
          <rect x="6" y="13" width="3" height="5.5" rx="1" fill="#3B82F6" />
          <rect x="10.5" y="9.5" width="3" height="9" rx="1" fill="#10B981" />
          <rect x="15" y="6.5" width="3" height="12" rx="1" fill="#F59E0B" />
        </svg>
      )
    case 'semrush':
      return (
        <svg {...common} fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#FF642D" />
          <path d="M6.5 13.2c2.2-2.8 5.2-3.2 8.2-1.8 1.3.6 2.3.5 3.1.2-1.4 2.8-4.2 4.6-7.6 4.4-1.6-.1-2.8-.9-3.7-2.8z" fill="#FFFFFF" />
        </svg>
      )
    case 'ahrefs':
      return (
        <svg {...common} fill="none">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#054ADA" />
          <text x="12" y="16.5" textAnchor="middle" fill="#FF8800" fontSize="13" fontWeight="900" fontFamily="system-ui, sans-serif">a</text>
        </svg>
      )
    case 'wordpress':
      return (
        <svg {...common} fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#21759B" />
          <text x="12" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="800" fontFamily="Georgia, serif">W</text>
        </svg>
      )
    case 'excel':
      return (
        <svg {...common} fill="none">
          <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="#217346" />
          <text x="12" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">X</text>
        </svg>
      )
    case 'seo':
    default:
      return (
        <svg {...common} fill="none">
          <circle cx="10.5" cy="10.5" r="6.2" fill="#E8F0FE" stroke="#4285F4" strokeWidth="2.1" />
          <path d="M15.4 15.4L20 20" stroke="#34A853" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M8 11.4l1.7-2 1.5 1.3 1.9-2.2" stroke="#EA4335" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}
