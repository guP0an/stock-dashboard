'use client'

import {
  Area,
  AreaChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts'
import { getHolding, StockInfo, StockRecord } from '@/lib/portfolio'

const CHART_COLORS = ['#b18a4a', '#7ca7ee', '#5da38d', '#cf705f', '#8a6bd6', '#5e97a5']

interface PortfolioChartProps {
  records: StockRecord[]
  stocks: StockInfo[]
}

export function PortfolioChart({ records, stocks }: PortfolioChartProps) {
  if (!records.length) {
    return null
  }

  const latest = records[records.length - 1]
  const previous = records[records.length - 2]
  const marketChange = marketMove(previous?.market_index, latest.market_index)

  const data = records.map((record) => ({
    date: record.date.slice(5),
    totalValue: record.total_value,
    ...Object.fromEntries(
      stocks.map((stock) => [
        `pl_${stock.id}`,
        getHolding(record, stock.id)?.pl ?? 0
      ])
    )
  }))

  const allocationData = stocks.map((stock, index) => {
    const value = getHolding(latest, stock.id)?.value ?? 0

    return {
      id: stock.id,
      name: stock.name,
      value,
      color: CHART_COLORS[index % CHART_COLORS.length],
      percentage: latest.total_value ? (value / latest.total_value) * 100 : 0
    }
  })

  const portfolioMomentum = previous
    ? ((latest.total_value / previous.total_value - 1) * 100)
    : 0

  const totalPLRatio = latest.total_value ? (latest.total_pl / latest.total_value) * 100 : 0

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_360px]">
        <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-white/84 p-6 shadow-[0_20px_54px_rgba(22,33,52,0.07)]">
          <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="mb-3 text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
                Total Portfolio Value
              </div>
              <div className="text-3xl font-semibold tracking-[-0.04em] text-[var(--text-primary)] sm:text-4xl">
                ¥{latest.total_value.toLocaleString('zh-CN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </div>
              <div className="mt-2 text-sm text-[var(--text-secondary)]">
                累计盈亏 {latest.total_pl > 0 ? '+' : latest.total_pl < 0 ? '-' : ''}¥
                {Math.abs(latest.total_pl).toLocaleString('zh-CN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <MetricChip
                label="Portfolio Momentum"
                value={`${portfolioMomentum > 0 ? '+' : ''}${portfolioMomentum.toFixed(2)}%`}
              />
              <MetricChip
                label="P&L / Asset"
                value={`${totalPLRatio > 0 ? '+' : ''}${totalPLRatio.toFixed(2)}%`}
              />
            </div>
          </div>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 16, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="portfolioFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#b18a4a" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#b18a4a" stopOpacity={0.03} />
                  </linearGradient>
                </defs>

                <CartesianGrid stroke="rgba(20,32,51,0.08)" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: 'rgba(20,32,51,0.42)' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'rgba(20,32,51,0.42)' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `¥${(value / 1000).toFixed(1)}k`}
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(177,138,74,0.18)', strokeWidth: 1 }}
                  contentStyle={{
                    background: 'rgba(255,255,255,0.98)',
                    border: '1px solid rgba(20,32,51,0.08)',
                    borderRadius: '16px',
                    color: '#142033',
                    boxShadow: '0 20px 40px rgba(22,33,52,0.12)'
                  }}
                  formatter={(value: number) =>
                    `¥${value.toLocaleString('zh-CN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}`
                  }
                  labelFormatter={(label) => `Date ${label}`}
                />
                <Area
                  type="monotone"
                  dataKey="totalValue"
                  stroke="#b18a4a"
                  fill="url(#portfolioFill)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-white/84 p-6 shadow-[0_20px_54px_rgba(22,33,52,0.07)]">
            <div className="mb-6 text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
              Allocation Structure
            </div>
            <div className="space-y-5">
              {allocationData.map((item) => (
                <div key={item.name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[var(--text-primary)]">{item.name}</span>
                    <span className="text-[var(--text-secondary)]">{item.percentage.toFixed(1)}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: item.color
                      }}
                    />
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    ¥{item.value.toLocaleString('zh-CN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-white/84 p-6 shadow-[0_20px_54px_rgba(22,33,52,0.07)]">
            <div className="mb-6 text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
              Market Snapshot
            </div>
            <div className="space-y-5">
              <SnapshotRow
                label="Benchmark"
                value={latest.market_index.toLocaleString('zh-CN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              />
              <SnapshotRow
                label="Benchmark Change"
                value={`${marketChange > 0 ? '+' : ''}${marketChange.toFixed(2)}%`}
                tone={marketChange >= 0 ? 'positive' : 'negative'}
              />
              <SnapshotRow
                label="Total Return"
                value={`${totalPLRatio > 0 ? '+' : ''}${totalPLRatio.toFixed(2)}%`}
                tone={totalPLRatio >= 0 ? 'positive' : 'negative'}
              />
              <SnapshotRow
                label="Daily Change"
                value={`${latest.daily_change > 0 ? '+' : latest.daily_change < 0 ? '-' : ''}¥${Math.abs(latest.daily_change).toFixed(2)}`}
                tone={latest.daily_change >= 0 ? 'positive' : 'negative'}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-white/84 p-6 shadow-[0_20px_54px_rgba(22,33,52,0.07)]">
        <div className="mb-8">
          <div className="text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
            Holdings P&L Comparison
          </div>
          <h3 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-primary)]">
            个股盈亏对比
          </h3>
        </div>

        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="rgba(20,32,51,0.08)" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: 'rgba(20,32,51,0.42)' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'rgba(20,32,51,0.42)' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `¥${value.toFixed(0)}`}
              />
              <ReferenceLine y={0} stroke="rgba(20,32,51,0.12)" />
              <Tooltip
                cursor={{ stroke: 'rgba(20,32,51,0.08)', strokeWidth: 1 }}
                contentStyle={{
                  background: 'rgba(255,255,255,0.98)',
                  border: '1px solid rgba(20,32,51,0.08)',
                  borderRadius: '16px',
                  color: '#142033'
                }}
                formatter={(value: number) => `¥${value.toFixed(2)}`}
              />
              {stocks.map((stock, index) => (
                <Line
                  key={stock.id}
                  type="monotone"
                  dataKey={`pl_${stock.id}`}
                  stroke={CHART_COLORS[index % CHART_COLORS.length]}
                  strokeWidth={2.5}
                  dot={false}
                  name={stock.name}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {stocks.map((stock, index) => (
            <LegendPill
              key={stock.id}
              color={CHART_COLORS[index % CHART_COLORS.length]}
              label={stock.name}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function MetricChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-muted)] px-4 py-3">
      <div className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
        {label}
      </div>
      <div className="mt-2 text-lg text-[var(--text-primary)]">{value}</div>
    </div>
  )
}

function LegendPill({ color, label }: { color: string; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--surface-border)] bg-[var(--surface-muted)] px-4 py-2 text-sm text-[var(--text-secondary)]">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </div>
  )
}

function SnapshotRow({
  label,
  value,
  tone = 'neutral'
}: {
  label: string
  value: string
  tone?: 'neutral' | 'positive' | 'negative'
}) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-4 last:border-b-0 last:pb-0">
      <span className="text-sm text-[var(--text-secondary)]">{label}</span>
      <span
        className={
          tone === 'positive'
            ? 'text-[var(--positive)]'
            : tone === 'negative'
              ? 'text-[var(--negative)]'
              : 'text-[var(--text-primary)]'
        }
      >
        {value}
      </span>
    </div>
  )
}

function marketMove(previous: number | undefined, current: number) {
  if (!previous) return 0
  return ((current / previous) - 1) * 100
}
