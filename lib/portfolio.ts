export interface PositionSnapshot {
  price: number
  value: number
  pl: number
}

export interface StockRecord {
  date: string
  holdings: Record<string, PositionSnapshot>
  total_value: number
  total_pl: number
  daily_change: number
  market_index: number
}

export interface StockInfo {
  id: string
  name: string
  englishName: string
  code: string
  shares: number
  cost_basis: number
}

export interface PortfolioDraftStock {
  id: string
  name: string
  englishName: string
  code: string
  shares: string
  costBasis: string
  currentPrice: string
}

export interface PortfolioData {
  records: StockRecord[]
  stocks: StockInfo[]
}

const LEGACY_ENGLISH_NAMES: Record<string, string> = {
  洛阳钼业: 'Luoyang Molybdenum',
  科大讯飞: 'iFLYTEK'
}

export function createStockId(name: string, code: string) {
  const base = (code || name || 'stock')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return base || `stock-${Math.random().toString(36).slice(2, 8)}`
}

export function normalizePortfolioData(input: unknown): PortfolioData {
  if (!input || typeof input !== 'object') {
    return { stocks: [], records: [] }
  }

  const raw = input as Record<string, unknown>

  if (Array.isArray(raw.stocks) && Array.isArray(raw.records)) {
    return {
      stocks: raw.stocks.map((stock) => {
        const item = stock as Record<string, unknown>
        const name = String(item.name ?? '未命名标的')
        const code = String(item.code ?? '')

        return {
          id: String(item.id ?? createStockId(name, code)),
          name,
          englishName: String(item.englishName ?? item.english_name ?? name),
          code,
          shares: Number(item.shares ?? 0),
          cost_basis: Number(item.cost_basis ?? item.costBasis ?? 0)
        }
      }),
      records: raw.records.map((record) => {
        const item = record as Record<string, unknown>
        const holdings = (item.holdings ?? {}) as Record<string, Record<string, unknown>>

        return {
          date: String(item.date ?? ''),
          holdings: Object.fromEntries(
            Object.entries(holdings).map(([key, value]) => [
              key,
              {
                price: Number(value.price ?? 0),
                value: Number(value.value ?? 0),
                pl: Number(value.pl ?? 0)
              }
            ])
          ),
          total_value: Number(item.total_value ?? 0),
          total_pl: Number(item.total_pl ?? 0),
          daily_change: Number(item.daily_change ?? 0),
          market_index: Number(item.market_index ?? 0)
        }
      })
    }
  }

  const legacyStocksObject = (raw.stocks ?? {}) as Record<string, Record<string, unknown>>
  const stocks = Object.entries(legacyStocksObject).map(([name, stock]) => ({
    id: createStockId(name, String(stock.code ?? '')),
    name,
    englishName: LEGACY_ENGLISH_NAMES[name] ?? name,
    code: String(stock.code ?? ''),
    shares: Number(stock.shares ?? 0),
    cost_basis: Number(stock.cost_basis ?? 0)
  }))

  const stockIdByName = Object.fromEntries(stocks.map((stock) => [stock.name, stock.id]))
  const records = Array.isArray(raw.records)
    ? raw.records.map((record) => {
        const item = record as Record<string, unknown>
        const holdings = Object.fromEntries(
          stocks.map((stock) => {
            const value = (item[stock.name] ?? {}) as Record<string, unknown>

            return [
              stockIdByName[stock.name],
              {
                price: Number(value.price ?? 0),
                value: Number(value.value ?? 0),
                pl: Number(value.pl ?? 0)
              }
            ]
          })
        )

        return {
          date: String(item.date ?? ''),
          holdings,
          total_value: Number(item.total_value ?? 0),
          total_pl: Number(item.total_pl ?? 0),
          daily_change: Number(item.daily_change ?? 0),
          market_index: Number(item.market_index ?? 0)
        }
      })
    : []

  return {
    stocks,
    records
  }
}

export function getLatestRecord(data: PortfolioData): StockRecord | null {
  if (!data.records || data.records.length === 0) return null
  return data.records[data.records.length - 1]
}

export function getPreviousRecord(data: PortfolioData): StockRecord | null {
  if (!data.records || data.records.length < 2) return null
  return data.records[data.records.length - 2]
}

export function getHolding(record: StockRecord | null, stockId: string): PositionSnapshot | null {
  if (!record) return null
  return record.holdings[stockId] ?? null
}

export function buildRecordFromInputs(params: {
  date: string
  marketIndex: number
  stocks: StockInfo[]
  pricesById: Record<string, number>
  previousRecord: StockRecord | null
}) {
  const holdings = Object.fromEntries(
    params.stocks.map((stock) => {
      const price = Number(params.pricesById[stock.id] ?? 0)
      const value = price * stock.shares
      const pl = (price - stock.cost_basis) * stock.shares

      return [
        stock.id,
        {
          price,
          value,
          pl
        }
      ]
    })
  )

  const totalValue = Object.values(holdings).reduce((sum, item) => sum + item.value, 0)
  const totalPL = Object.values(holdings).reduce((sum, item) => sum + item.pl, 0)
  const previousTotalValue = params.previousRecord?.total_value ?? totalValue

  return {
    date: params.date,
    holdings,
    total_value: totalValue,
    total_pl: totalPL,
    daily_change: totalValue - previousTotalValue,
    market_index: params.marketIndex
  }
}
