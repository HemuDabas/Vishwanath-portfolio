import { getPortfolioData } from '@/lib/portfolioService'
import PortfolioClient from '@/components/PortfolioClient'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const data = await getPortfolioData()
  return <PortfolioClient data={data} />
}
