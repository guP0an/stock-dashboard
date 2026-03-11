import { getHolding, getLatestRecord, getPreviousRecord, PortfolioData } from '@/lib/portfolio'
import { OverviewCards } from './OverviewCards'
import { StockCard } from './StockCard'
import { PortfolioChart } from './PortfolioChart'

export function StockDashboard({ data }: { data: PortfolioData }) {
  const latest = getLatestRecord(data)
  const previous = getPreviousRecord(data)

  if (!latest) {
    return <div className="text-center text-[var(--text-muted)]">暂无数据 No data available</div>
  }

  const investedCapital = data.stocks.reduce(
    (sum, stock) => sum + stock.cost_basis * stock.shares,
    0
  )

  const marketChangePct = previous
    ? ((latest.market_index / previous.market_index - 1) * 100)
    : 0

  return (
    <div className="space-y-14">
      <section className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.35em] text-[var(--text-muted)]">
              Portfolio Overview
            </p>
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-[var(--text-primary)] sm:text-3xl">
              核心表现总览
            </h2>
          </div>

          <div className="grid gap-3 text-sm text-[var(--text-secondary)] sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--surface-border)] bg-white/70 px-4 py-3">
              <div className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
                Positions
              </div>
              <div className="mt-2 text-lg text-[var(--text-primary)]">
                {String(data.stocks.length).padStart(2, '0')}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--surface-border)] bg-white/70 px-4 py-3">
              <div className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
                Data Points
              </div>
              <div className="mt-2 text-lg text-[var(--text-primary)]">{data.records.length}</div>
            </div>
            <div className="rounded-2xl border border-[var(--surface-border)] bg-white/70 px-4 py-3">
              <div className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
                Benchmark
              </div>
              <div className="mt-2 text-lg text-[var(--text-primary)]">SSE Index</div>
            </div>
          </div>
        </div>

        <OverviewCards
          totalValue={latest.total_value}
          totalPL={latest.total_pl}
          dailyChange={latest.daily_change}
          marketIndex={latest.market_index}
          marketChangePct={marketChangePct}
          investedCapital={investedCapital}
        />
      </section>

      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[var(--text-muted)]">
              Historical Trends
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-primary)]">
              资产走势与配置结构
            </h2>
          </div>
        </div>
        <PortfolioChart records={data.records} stocks={data.stocks} />
      </section>

      <section className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--text-muted)]">
            Holdings
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-primary)]">
            个股表现明细
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
          {data.stocks.map((stock) => {
            const latestHolding = getHolding(latest, stock.id)
            const previousHolding = getHolding(previous, stock.id)

            if (!latestHolding) {
              return null
            }

            const dailyPct = previousHolding?.price
              ? ((latestHolding.price / previousHolding.price) - 1) * 100
              : 0

            const dailyChange = previousHolding
              ? latestHolding.value - previousHolding.value
              : 0

            return (
              <StockCard
                key={stock.id}
                name={stock.name}
                englishName={stock.englishName}
                code={stock.code}
                currentPrice={latestHolding.price}
                costBasis={stock.cost_basis}
                shares={stock.shares}
                marketValue={latestHolding.value}
                positionPL={latestHolding.pl}
                dailyPct={dailyPct}
                dailyChange={dailyChange}
                records={data.records.map((record) => ({
                  date: record.date,
                  price: getHolding(record, stock.id)?.price ?? 0
                }))}
              />
            )
          })}
        </div>
      </section>
    </div>
  )
}
