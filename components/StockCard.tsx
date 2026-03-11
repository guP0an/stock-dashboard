import { clsx } from 'clsx'
import { StockMiniChart } from './StockMiniChart'

interface StockCardProps {
  name: string
  englishName: string
  code: string
  currentPrice: number
  costBasis: number
  shares: number
  marketValue: number
  positionPL: number
  dailyPct: number
  dailyChange: number
  records: Array<{ date: string; price: number }>
}

export function StockCard({
  name,
  englishName,
  code,
  currentPrice,
  costBasis,
  shares,
  marketValue,
  positionPL,
  dailyPct,
  dailyChange,
  records
}: StockCardProps) {
  const returnPct = (positionPL / (costBasis * shares)) * 100
  const toneClass =
    dailyPct >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'

  return (
    <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-white/84 p-6 shadow-[0_20px_54px_rgba(22,33,52,0.07)] sm:p-7">
      <div className="mb-8 flex items-start justify-between gap-4 border-b border-[var(--surface-border)] pb-6">
        <div>
          <div className="mb-3 text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
            Single Holding
          </div>
          <h3 className="text-3xl font-semibold tracking-[-0.04em] text-[var(--text-primary)]">
            {name}
          </h3>
          <div className="mt-2 text-sm uppercase tracking-[0.24em] text-[var(--text-muted)]">
            {englishName} · {code}
          </div>
        </div>

        <div className="rounded-full border border-[var(--surface-border)] bg-[var(--accent-soft)] px-4 py-2 text-xs uppercase tracking-[0.26em] text-[var(--accent)]">
          Equity
        </div>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <div className={clsx('text-5xl font-semibold tracking-[-0.05em] sm:text-6xl', toneClass)}>
            ¥{currentPrice.toFixed(2)}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span
              className={clsx(
                'rounded-full border px-3 py-1 text-sm',
                dailyPct >= 0
                  ? 'border-[var(--positive)]/25 bg-[rgba(121,195,157,0.12)] text-[var(--positive)]'
                  : 'border-[var(--negative)]/25 bg-[rgba(239,141,132,0.12)] text-[var(--negative)]'
              )}
            >
              {dailyPct > 0 ? '+' : ''}
              {dailyPct.toFixed(2)}%
            </span>
            <span className="rounded-full border border-[var(--surface-border)] bg-[var(--surface-muted)] px-3 py-1 text-sm text-[var(--text-secondary)]">
              Daily move
            </span>
          </div>
        </div>

        <div className="grid gap-3 text-right sm:grid-cols-2 lg:grid-cols-1">
          <InfoChip label="Shares" value={`${shares}`} />
          <InfoChip label="Cost Basis" value={`¥${costBasis.toFixed(4)}`} />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <MetricRow
          label="当前市值 Market Value"
          value={`¥${marketValue.toLocaleString('zh-CN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}`}
        />
        <MetricRow
          label="持仓盈亏 Position P&L"
          value={`${positionPL > 0 ? '+' : positionPL < 0 ? '-' : ''}¥${Math.abs(positionPL).toFixed(2)}`}
          valueClassName={positionPL >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}
        />
        <MetricRow
          label="盈亏比例 Return"
          value={`${returnPct > 0 ? '+' : ''}${returnPct.toFixed(2)}%`}
          valueClassName={returnPct >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}
        />
        <MetricRow
          label="当日盈亏 Daily P&L"
          value={`${dailyChange > 0 ? '+' : dailyChange < 0 ? '-' : ''}¥${Math.abs(dailyChange).toFixed(2)}`}
          valueClassName={dailyChange >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}
        />
      </div>

      <div className="mt-8 rounded-[1.5rem] border border-[var(--surface-border)] bg-[var(--surface-muted)] p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
              Price Trend
            </div>
            <div className="mt-2 text-lg text-[var(--text-primary)]">成本线对比走势</div>
          </div>
          <div className="text-right text-sm text-[var(--text-muted)]">
            Cost basis
            <div className="mt-1 text-[var(--text-primary)]">¥{costBasis.toFixed(2)}</div>
          </div>
        </div>

        <StockMiniChart
          records={records}
          costBasis={costBasis}
        />
      </div>
    </div>
  )
}

function MetricRow({
  label,
  value,
  valueClassName
}: {
  label: string
  value: string
  valueClassName?: string
}) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--surface-border)] bg-white/70 p-4">
      <div className="mb-4 text-sm text-[var(--text-muted)]">
        {label}
      </div>
      <span className={clsx(
        'text-2xl font-medium tracking-[-0.03em]',
        valueClassName || 'text-[var(--text-primary)]'
      )}>
        {value}
      </span>
    </div>
  )
}

function InfoChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-muted)] px-4 py-3">
      <div className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
        {label}
      </div>
      <div className="mt-2 text-lg text-[var(--text-primary)]">{value}</div>
    </div>
  )
}
