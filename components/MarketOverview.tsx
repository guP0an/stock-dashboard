import { MarketOverview as MarketOverviewData } from '@/lib/market'

export function MarketOverview({ overview }: { overview: MarketOverviewData }) {
  const domestic = overview.indices.filter((item) => item.group === 'domestic')
  const global = overview.indices.filter((item) => item.group === 'global')

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-[var(--text-muted)]">
          Market Overview
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-primary)]">
          国内外大盘情况
        </h2>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <MarketGroup
          title="国内市场"
          summary={overview.domesticSummary}
          items={domestic}
        />
        <MarketGroup
          title="海外市场"
          summary={overview.globalSummary}
          items={global}
        />
      </div>
    </section>
  )
}

function MarketGroup({
  title,
  summary,
  items
}: {
  title: string
  summary: string
  items: MarketOverviewData['indices']
}) {
  return (
    <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-white/84 p-6 shadow-[0_20px_54px_rgba(22,33,52,0.07)]">
      <div className="mb-5 text-lg font-medium text-[var(--text-primary)]">
        {title}
      </div>
      <p className="mb-6 text-sm leading-7 text-[var(--text-secondary)]">
        {summary}
      </p>
      <div className="space-y-4">
        {items.map((item) => (
          <a
            key={item.key}
            href={item.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-muted)] px-4 py-4 transition-colors hover:bg-white"
          >
            <div>
              <div className="text-base text-[var(--text-primary)]">{item.name}</div>
              <div className="mt-1 text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">
                {item.symbol}
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-medium text-[var(--text-primary)]">
                {item.close.toLocaleString('zh-CN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </div>
              <div className={item.changePct >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'}>
                {item.changePct >= 0 ? '+' : ''}
                {item.changePct.toFixed(2)}%
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
