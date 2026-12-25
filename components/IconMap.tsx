'use client'

import {
  SearchCheck,
  Sparkles,
  MapPin,
  TrendingUp,
  Filter,
  BarChart3,
  FileText,
  Palette,
  Globe2,
  Rocket,
  type LucideIcon,
} from 'lucide-react'
import type { ExpertiseIconKey } from '@/types/portfolio'

export const EXPERTISE_ICON_MAP: Record<ExpertiseIconKey, LucideIcon> = {
  technical: SearchCheck,
  ai: Sparkles,
  local: MapPin,
  paid: TrendingUp,
  b2b: Filter,
  analytics: BarChart3,
  content: FileText,
  creative: Palette,
  globe: Globe2,
  trending: Rocket,
}

export const EXPERTISE_ICON_OPTIONS: { value: ExpertiseIconKey; label: string }[] = [
  { value: 'technical', label: 'Technical SEO / Audit' },
  { value: 'ai', label: 'AI Search (AEO / GEO)' },
  { value: 'local', label: 'Local SEO / Maps' },
  { value: 'paid', label: 'Paid Ads / Growth' },
  { value: 'b2b', label: 'B2B Lead Funnel' },
  { value: 'analytics', label: 'Analytics / GA4' },
  { value: 'content', label: 'Content Strategy' },
  { value: 'creative', label: 'Design & Video' },
  { value: 'globe', label: 'Global Search' },
  { value: 'trending', label: 'Rocket / Scale' },
]

export function ExpertiseIcon({
  icon,
  className,
}: {
  icon: ExpertiseIconKey
  className?: string
}) {
  const Icon = EXPERTISE_ICON_MAP[icon] || SearchCheck
  return <Icon className={className} strokeWidth={1.55} aria-hidden="true" />
}
