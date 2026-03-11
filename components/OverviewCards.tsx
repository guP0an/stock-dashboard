import { clsx } from 'clsx'

interface OverviewCardsProps {
  totalValue: number
  totalPL: number
  dailyChange: number
  marketIndex: number
  marketChangePct: number
  investedCapital: number
}

export function OverviewCards({
  totalValue,
  totalPL,
  dailyChange,
  marketIndex,
  marketChangePct,
  investedCapital
}: OverviewCardsProps) {
  const totalReturnPct = investedCapital ? (totalPL / investedCapital) * 100 : 0

  const items = [
    {
      label: '总资产 Total Assets',
      value: `¥${totalValue.toLocaleString('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`,
      subtitle: `累计盈亏 ${totalPL > 0 ? '+' : totalPL < 0 ? '-' : ''}¥${Math.abs(totalPL).toLocaleString('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`,
      tone:
        totalPL > 0 ? 'text-[var(--text-primary)]' : totalPL < 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-primary)]',
      border:
        totalPL > 0 ? 'border-t-[var(--positive)]' : totalPL < 0 ? 'border-t-[var(--negative)]' : 'border-t-[var(--accent)]'
    },
    {
      label: '当日盈亏 Daily Change',
      value: `¥${dailyChange > 0 ? '+' : ''}${dailyChange.toLocaleString('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`,
      subtitle: dailyChange > 0 ? 'Session in profit' : dailyChange < 0 ? 'Session under pressure' : 'No daily move',
      tone:
        dailyChange > 0
          ? 'text-[var(--positive)]'
          : dailyChange < 0
            ? 'text-[var(--negative)]'
            : 'text-[var(--text-primary)]',
      border:
        dailyChange > 0
          ? 'border-t-[var(--positive)]'
          : dailyChange < 0
            ? 'border-t-[var(--negative)]'
            : 'border-t-[var(--accent)]'
    },
    {
      label: '累计回报 Total Return',
      value: `${totalReturnPct > 0 ? '+' : ''}${totalReturnPct.toFixed(2)}%`,
      subtitle: `投入本金 ¥${investedCapital.toLocaleString('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`,
      tone:
        totalReturnPct > 0
          ? 'text-[var(--positive)]'
          : totalReturnPct < 0
            ? 'text-[var(--negative)]'
            : 'text-[var(--text-primary)]',
      border:
        totalReturnPct > 0
          ? 'border-t-[var(--positive)]'
          : totalReturnPct < 0
            ? 'border-t-[var(--negative)]'
            : 'border-t-[var(--accent)]'
    },
    {
      label: '上证指数 Benchmark',
      value: marketIndex.toLocaleString('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }),
      subtitle: `${marketChangePct > 0 ? '+' : ''}${marketChangePct.toFixed(2)}% vs previous day`,
      tone:
        marketChangePct > 0
          ? 'text-[var(--positive)]'
          : marketChangePct < 0
            ? 'text-[var(--negative)]'
            : 'text-[var(--text-primary)]',
      border:
        marketChangePct > 0
          ? 'border-t-[var(--positive)]'
          : marketChangePct < 0
            ? 'border-t-[var(--negative)]'
            : 'border-t-[var(--accent)]'
    }
  ]

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        return (
          <div
            key={item.label}
            className={clsx(
              'rounded-[1.5rem] border border-[var(--surface-border)] border-t-4 bg-white/82 p-6 shadow-[0_18px_44px_rgba(22,33,52,0.06)]',
              item.border
            )}
          >
            <div className="mb-8 text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
              {item.label}
            </div>

            <div className={clsx('text-3xl font-semibold tracking-[-0.04em] sm:text-4xl', item.tone)}>
              {item.value}
            </div>
            <div className="mt-3 text-sm text-[var(--text-secondary)]">
              {item.subtitle}
            </div>
          </div>
        )
      })}
    </div>
  )
}
