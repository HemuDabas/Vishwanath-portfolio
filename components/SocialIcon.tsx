'use client'

import type { SocialPlatformKey } from '@/types/portfolio'
import { Globe, MessageCircle, Send } from 'lucide-react'

export const SOCIAL_PLATFORM_OPTIONS: {
  value: SocialPlatformKey
  label: string
  placeholder: string
}[] = [
  { value: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/yourprofile' },
  { value: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/yourhandle' },
  { value: 'twitter', label: 'X / Twitter', placeholder: 'https://x.com/yourhandle' },
  { value: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/yourpage' },
  { value: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@yourchannel' },
  { value: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/918800706930' },
  { value: 'telegram', label: 'Telegram', placeholder: 'https://t.me/yourhandle' },
  { value: 'github', label: 'GitHub', placeholder: 'https://github.com/yourhandle' },
  { value: 'medium', label: 'Medium', placeholder: 'https://medium.com/@yourhandle' },
  { value: 'threads', label: 'Threads', placeholder: 'https://threads.net/@yourhandle' },
  { value: 'pinterest', label: 'Pinterest', placeholder: 'https://pinterest.com/yourhandle' },
  { value: 'behance', label: 'Behance', placeholder: 'https://behance.net/yourhandle' },
  { value: 'dribbble', label: 'Dribbble', placeholder: 'https://dribbble.com/yourhandle' },
  { value: 'website', label: 'Website / Other', placeholder: 'https://yourwebsite.com' },
]

export function getPlatformLabel(platform: SocialPlatformKey): string {
  return SOCIAL_PLATFORM_OPTIONS.find((p) => p.value === platform)?.label || 'Link'
}

export function SocialIcon({
  platform,
  size = 18,
  className,
}: {
  platform: SocialPlatformKey
  size?: number
  className?: string
}) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    className,
    'aria-hidden': true as const,
  }

  switch (platform) {
    case 'linkedin':
      return (
        <svg {...props}>
          <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
        </svg>
      )
    case 'instagram':
      return (
        <svg {...props} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      )
    case 'twitter':
      return (
        <svg {...props}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    case 'facebook':
      return (
        <svg {...props}>
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      )
    case 'youtube':
      return (
        <svg {...props}>
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      )
    case 'github':
      return (
        <svg {...props}>
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
      )
    case 'whatsapp':
      return <MessageCircle size={size} className={className} aria-hidden="true" />
    case 'telegram':
      return <Send size={size} className={className} aria-hidden="true" />
    case 'medium':
      return (
        <svg {...props}>
          <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
        </svg>
      )
    case 'threads':
      return (
        <svg {...props} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12a7 7 0 1 0-2.5 5.4" />
          <path d="M16 12c0-2.5-1.8-4-4-4s-4 1.5-4 4 1.8 4 4 4c1.5 0 2.7-.7 3.4-1.8" />
          <path d="M16 12v1.2a2.3 2.3 0 0 0 4.6 0V12" />
        </svg>
      )
    case 'pinterest':
      return (
        <svg {...props}>
          <path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 01.069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
        </svg>
      )
    case 'behance':
      return (
        <svg {...props}>
          <path d="M7.5 11.2c1.1 0 1.8-.6 1.8-1.6 0-.9-.6-1.5-1.8-1.5H4.8v3.1h2.7zm.3 4.8c1.2 0 2-.7 2-1.8 0-1.1-.7-1.7-2.1-1.7H4.8V16h3zM2 6h5.8c2.6 0 4.2 1.3 4.2 3.4 0 1.3-.7 2.4-1.8 2.9 1.4.4 2.3 1.6 2.3 3.2 0 2.3-1.8 3.6-4.5 3.6H2V6zm12.5 1.2h5.2v1.5h-5.2V7.2zm2.7 10.6c-2.5 0-4.2-1.7-4.2-4.3 0-2.7 1.8-4.4 4.2-4.4 2.6 0 4.1 1.7 4.1 4.6v.5h-5.8c.1 1.2.8 1.9 1.9 1.9.8 0 1.4-.4 1.7-1l1.8.8c-.6 1.2-1.8 1.9-3.7 1.9zm1.6-5.1c-.1-1-.7-1.6-1.6-1.6-1 0-1.6.6-1.7 1.6h3.3z" />
        </svg>
      )
    case 'dribbble':
      return (
        <svg {...props} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32" />
        </svg>
      )
    default:
      return <Globe size={size} className={className} aria-hidden="true" />
  }
}
