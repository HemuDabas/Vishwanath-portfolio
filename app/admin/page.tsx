import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getPortfolioData } from '@/lib/portfolioService'
import AdminDashboardClient from '@/components/AdminDashboardClient'
import './admin.css'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const session = await getSession()
  if (!session) {
    redirect('/admin/login')
  }

  const portfolio = await getPortfolioData()

  return (
    <AdminDashboardClient
      initialData={portfolio}
      user={{ name: session.name, email: session.email }}
    />
  )
}
