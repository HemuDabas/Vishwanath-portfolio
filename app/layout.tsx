import type { Metadata } from 'next'
import '@fontsource-variable/manrope'
import './style.css'
import { getPortfolioData } from '@/lib/portfolioService'

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPortfolioData()
  return {
    icons: { icon: '/v.svg' },
    title: settings.siteTitle,
    description: settings.siteDescription,
  }
}

export const dynamic = 'force-dynamic'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getPortfolioData()
  const theme = settings.defaultTheme === 'dark' ? 'dark' : 'light'
  return (
    <html lang="en" data-theme={theme} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
