import { PortfolioWorkspace } from '@/components/PortfolioWorkspace'
import { majorNews } from '@/data/majorNews'
import { getPortfolioData } from '@/lib/data'
import { getMarketOverview } from '@/lib/market'

export default async function Home() {
  const [data, marketOverview] = await Promise.all([
    getPortfolioData(),
    getMarketOverview()
  ])

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-10 lg:py-16">
        <PortfolioWorkspace
          initialData={data}
          marketOverview={marketOverview}
          news={majorNews}
        />
      </div>
    </main>
  )
}
