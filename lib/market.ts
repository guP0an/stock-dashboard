export interface MarketIndexSnapshot {
  key: string
  group: 'domestic' | 'global'
  name: string
  symbol: string
  close: number
  changePct: number
  sourceUrl: string
}

export interface MarketOverview {
  indices: MarketIndexSnapshot[]
  domesticSummary: string
  globalSummary: string
}

interface IndexConfig {
  key: string
  group: 'domestic' | 'global'
  name: string
  symbol: string
}

const INDEX_CONFIGS: IndexConfig[] = [
  { key: 'shanghai', group: 'domestic', name: '上证指数', symbol: '^shc' },
  { key: 'hangseng', group: 'domestic', name: '恒生指数', symbol: '^hsi' },
  { key: 'sp500', group: 'global', name: 'S&P 500', symbol: '^spx' },
  { key: 'nasdaq', group: 'global', name: 'NASDAQ', symbol: '^ndq' }
]

async function fetchIndexSnapshot(config: IndexConfig): Promise<MarketIndexSnapshot | null> {
  try {
    const response = await fetch(`https://stooq.com/q/d/l/?s=${config.symbol}&i=d`, {
      next: { revalidate: 60 * 60 * 4 }
    })

    if (!response.ok) {
      return null
    }

    const csv = await response.text()
    const rows = csv
      .trim()
      .split('\n')
      .slice(1)
      .map((line) => line.split(','))
      .filter((row) => row.length >= 5)

    const latest = rows.at(-1)
    const previous = rows.at(-2)

    if (!latest || !previous) {
      return null
    }

    const latestClose = Number(latest[4])
    const previousClose = Number(previous[4])

    if (!Number.isFinite(latestClose) || !Number.isFinite(previousClose) || previousClose === 0) {
      return null
    }

    return {
      key: config.key,
      group: config.group,
      name: config.name,
      symbol: config.symbol,
      close: latestClose,
      changePct: ((latestClose / previousClose) - 1) * 100,
      sourceUrl: `https://stooq.com/q/?s=${config.symbol}`
    }
  } catch {
    return null
  }
}

function buildSummary(title: string, indices: MarketIndexSnapshot[]) {
  if (!indices.length) {
    return `${title}暂无可用行情数据。`
  }

  const strongest = indices.reduce((best, item) => item.changePct > best.changePct ? item : best)
  const weakest = indices.reduce((worst, item) => item.changePct < worst.changePct ? item : worst)
  const avg = indices.reduce((sum, item) => sum + item.changePct, 0) / indices.length

  return `${title}整体${avg >= 0 ? '偏强' : '偏弱'}，其中${strongest.name}${strongest.changePct > 0 ? '领涨' : '相对抗跌'}，日内变动${strongest.changePct > 0 ? '+' : ''}${strongest.changePct.toFixed(2)}%；${weakest.name}表现最弱，变动${weakest.changePct > 0 ? '+' : ''}${weakest.changePct.toFixed(2)}%。`
}

export async function getMarketOverview(): Promise<MarketOverview> {
  const indices = (await Promise.all(INDEX_CONFIGS.map(fetchIndexSnapshot))).filter(
    (item): item is MarketIndexSnapshot => item !== null
  )

  const domestic = indices.filter((item) => item.group === 'domestic')
  const global = indices.filter((item) => item.group === 'global')

  return {
    indices,
    domesticSummary: buildSummary('国内市场', domestic),
    globalSummary: buildSummary('海外市场', global)
  }
}
