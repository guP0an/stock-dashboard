'use client'

import { useEffect, useMemo, useState } from 'react'
import { DailyBrief } from '@/components/DailyBrief'
import { MajorNewsList } from '@/components/MajorNewsList'
import { MarketOverview } from '@/components/MarketOverview'
import { PortfolioInputPanel } from '@/components/PortfolioInputPanel'
import { SectorWatch } from '@/components/SectorWatch'
import { StockDashboard } from '@/components/StockDashboard'
import { MajorNewsItem } from '@/data/majorNews'
import { buildDailyBrief } from '@/lib/insights'
import { MarketOverview as MarketOverviewData } from '@/lib/market'
import {
  buildRecordFromInputs,
  createStockId,
  getHolding,
  getLatestRecord,
  normalizePortfolioData,
  PortfolioDraftStock,
  PortfolioData,
  StockInfo
} from '@/lib/portfolio'
import { parsePortfolioScreenshotText } from '@/lib/screenshotParser'
import { buildSectorWatch } from '@/lib/sectors'

const STORAGE_KEY = 'stock-dashboard-user-portfolio'

interface PortfolioWorkspaceProps {
  initialData: PortfolioData
  marketOverview: MarketOverviewData
  news: MajorNewsItem[]
}

export function PortfolioWorkspace({
  initialData,
  marketOverview,
  news
}: PortfolioWorkspaceProps) {
  const initialLatest = getLatestRecord(initialData)
  const [portfolioData, setPortfolioData] = useState(initialData)
  const [draftDate, setDraftDate] = useState(initialLatest?.date ?? getTodayDate())
  const [draftMarketIndex, setDraftMarketIndex] = useState(
    initialLatest?.market_index ? String(initialLatest.market_index) : ''
  )
  const [draftStocks, setDraftStocks] = useState<PortfolioDraftStock[]>(() => buildDraftStocks(initialData))
  const [pasteText, setPasteText] = useState('')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [isOcrLoading, setIsOcrLoading] = useState(false)
  const [recognizedSummary, setRecognizedSummary] = useState<string | null>(null)

  function applyPortfolioData(nextData: PortfolioData, message?: string) {
    const latest = getLatestRecord(nextData)
    setPortfolioData(nextData)
    setDraftDate(latest?.date ?? getTodayDate())
    setDraftMarketIndex(latest?.market_index ? String(latest.market_index) : '')
    setDraftStocks(buildDraftStocks(nextData))
    if (message) {
      setStatusMessage(message)
    }
  }

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)

    if (!saved) {
      return
    }

    try {
      const nextData = normalizePortfolioData(JSON.parse(saved))
      queueMicrotask(() => {
        applyPortfolioData(nextData, '已加载你上次保存在本地的持仓数据。')
      })
    } catch {
      queueMicrotask(() => {
        setStatusMessage('本地数据读取失败，已回退到默认示例。')
      })
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolioData))
  }, [portfolioData])

  const latestDate = portfolioData.records.at(-1)?.date ?? '--'
  const dailyBrief = useMemo(() => buildDailyBrief(portfolioData), [portfolioData])
  const sectorWatch = useMemo(
    () => buildSectorWatch(portfolioData, marketOverview, news),
    [portfolioData, marketOverview, news]
  )

  function handleStockChange(index: number, field: keyof PortfolioDraftStock, value: string) {
    setDraftStocks((current) =>
      current.map((stock, stockIndex) =>
        stockIndex === index ? { ...stock, [field]: value } : stock
      )
    )
  }

  function handleAddStock() {
    setDraftStocks((current) => [
      ...current,
      {
        id: '',
        name: '',
        englishName: '',
        code: '',
        shares: '',
        costBasis: '',
        currentPrice: ''
      }
    ])
  }

  function handleRemoveStock(index: number) {
    setDraftStocks((current) => current.filter((_, stockIndex) => stockIndex !== index))
  }

  function handleApplyPaste() {
    try {
      const parsed = parsePortfolioText(pasteText)
      if (parsed.date) setDraftDate(parsed.date)
      if (parsed.marketIndex) setDraftMarketIndex(parsed.marketIndex)
      if (parsed.stocks.length) setDraftStocks(parsed.stocks)
      setStatusMessage('文本解析成功，已填入表单。')
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : '文本解析失败。')
    }
  }

  async function handleUploadImages(files: FileList | null) {
    if (!files?.length) {
      return
    }

    setIsOcrLoading(true)
    setRecognizedSummary(null)

    try {
      const { recognize } = await import('tesseract.js')
      let mergedStocks = [...draftStocks]
      const recognizedNames: string[] = []

      for (const file of Array.from(files)) {
        const result = await recognize(file, 'chi_sim+eng')
        const parsed = parsePortfolioScreenshotText(result.data.text, mergedStocks)
        mergedStocks = mergeDraftStocks(mergedStocks, parsed.stocks)
        recognizedNames.push(...parsed.stocks.map((stock) => stock.name))
      }

      setDraftStocks(mergedStocks)
      setRecognizedSummary(
        recognizedNames.length
          ? `已从截图识别出：${Array.from(new Set(recognizedNames)).join('、')}。请检查价格和成本后再保存。`
          : '截图识别完成，但暂时没有匹配到股票。'
      )
      setStatusMessage('截图识别完成，表单已自动填充。')
    } catch (error) {
      setStatusMessage(
        error instanceof Error
          ? `截图识别失败：${error.message}`
          : '截图识别失败，请换一张更清晰的截图再试。'
      )
    } finally {
      setIsOcrLoading(false)
    }
  }

  function handleSave() {
    const normalizedStocks = draftStocks
      .filter((stock) => stock.name.trim() || stock.code.trim())
      .map((stock) => normalizeDraftStock(stock))

    if (!normalizedStocks.length) {
      setStatusMessage('请至少填写一只股票。')
      return
    }

    if (!draftDate) {
      setStatusMessage('请填写日期。')
      return
    }

    const marketIndex = Number(draftMarketIndex || 0)
    const pricesById = Object.fromEntries(
      normalizedStocks.map((stock) => [stock.id, Number(stock.currentPrice)])
    )

    const previousRecord =
      portfolioData.records.at(-1)?.date === draftDate
        ? portfolioData.records.at(-2) ?? null
        : portfolioData.records.at(-1) ?? null

    const nextRecord = buildRecordFromInputs({
      date: draftDate,
      marketIndex,
      stocks: normalizedStocks.map(toStockInfo),
      pricesById,
      previousRecord
    })

    const nextRecords =
      portfolioData.records.at(-1)?.date === draftDate
        ? [...portfolioData.records.slice(0, -1), nextRecord]
        : [...portfolioData.records, nextRecord]

    applyPortfolioData(
      {
        stocks: normalizedStocks.map(toStockInfo),
        records: nextRecords
      },
      '已保存到本地，仪表盘内容已更新。'
    )
  }

  function handleReset() {
    window.localStorage.removeItem(STORAGE_KEY)
    applyPortfolioData(initialData)
    setPasteText('')
    setStatusMessage('已恢复为默认示例数据。')
  }

  return (
    <>
      <header className="mb-14 grid gap-8 border-b border-[var(--surface-border)] pb-10 md:grid-cols-[minmax(0,1.6fr)_280px] md:items-end">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
            <span className="rounded-full border border-[var(--surface-border)] bg-white/70 px-4 py-1.5">
              Portfolio Report
            </span>
            <span className="rounded-full border border-[var(--accent)]/20 bg-[var(--accent-soft)] px-4 py-1.5 text-[var(--accent)]">
              Personal Input Enabled
            </span>
          </div>

          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.35em] text-[var(--text-muted)]">
              Lord Gu Panpan
            </p>
            <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.05em] text-[var(--text-primary)] sm:text-5xl lg:text-[5.25rem]">
              投资组合总览
              <span className="mt-2 block font-medium text-[var(--text-secondary)]">
                Investment Dashboard
              </span>
            </h1>
          </div>

          <p className="max-w-2xl text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
            现在你可以直接输入自己的持仓和最新价格，系统会在本地保存数据，并自动刷新日报、板块观察和图表。
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-[var(--surface-border)] bg-white/80 p-5 shadow-[0_24px_60px_rgba(22,33,52,0.08)] backdrop-blur md:justify-self-end">
          <div className="space-y-5">
            <div>
              <div className="text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
                Prepared For
              </div>
              <div className="mt-2 text-xl font-medium text-[var(--text-primary)]">
                Lord 谷盼盼
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-[var(--surface-border)] pt-4">
              <div>
                <div className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
                  Updated
                </div>
                <div className="mt-2 text-base text-[var(--text-primary)]">
                  {latestDate}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
                  Storage
                </div>
                <div className="mt-2 text-base text-[var(--text-primary)]">
                  Local
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <PortfolioInputPanel
        date={draftDate}
        marketIndex={draftMarketIndex}
        stocks={draftStocks}
        pasteText={pasteText}
        statusMessage={statusMessage}
        isOcrLoading={isOcrLoading}
        recognizedSummary={recognizedSummary}
        onDateChange={setDraftDate}
        onMarketIndexChange={setDraftMarketIndex}
        onStockChange={handleStockChange}
        onAddStock={handleAddStock}
        onRemoveStock={handleRemoveStock}
        onPasteTextChange={setPasteText}
        onApplyPaste={handleApplyPaste}
        onUploadImages={handleUploadImages}
        onSave={handleSave}
        onReset={handleReset}
      />

      <div className="mt-14 space-y-14">
        <StockDashboard data={portfolioData} />
        {dailyBrief ? <DailyBrief brief={dailyBrief} /> : null}
        {sectorWatch ? <SectorWatch data={sectorWatch} /> : null}
        <MarketOverview overview={marketOverview} />
        <MajorNewsList items={news} />
      </div>
    </>
  )
}

function buildDraftStocks(data: PortfolioData): PortfolioDraftStock[] {
  const latest = getLatestRecord(data)

  if (!data.stocks.length) {
    return [
      {
        id: '',
        name: '',
        englishName: '',
        code: '',
        shares: '',
        costBasis: '',
        currentPrice: ''
      }
    ]
  }

  return data.stocks.map((stock) => ({
    id: stock.id,
    name: stock.name,
    englishName: stock.englishName,
    code: stock.code,
    shares: String(stock.shares),
    costBasis: String(stock.cost_basis),
    currentPrice: String(getHolding(latest, stock.id)?.price ?? stock.cost_basis)
  }))
}

function normalizeDraftStock(stock: PortfolioDraftStock) {
  const name = stock.name.trim()
  const code = stock.code.trim()

  return {
    id: stock.id || createStockId(name, code),
    name,
    englishName: stock.englishName.trim() || name,
    code,
    shares: Number(stock.shares || 0),
    costBasis: Number(stock.costBasis || 0),
    currentPrice: Number(stock.currentPrice || 0)
  }
}

function toStockInfo(stock: ReturnType<typeof normalizeDraftStock>): StockInfo {
  return {
    id: stock.id,
    name: stock.name,
    englishName: stock.englishName,
    code: stock.code,
    shares: stock.shares,
    cost_basis: stock.costBasis
  }
}

function parsePortfolioText(text: string) {
  const trimmed = text.trim()

  if (!trimmed) {
    throw new Error('请先粘贴内容再解析。')
  }

  try {
    const parsed = JSON.parse(trimmed) as {
      date?: string
      marketIndex?: number | string
      stocks?: Array<Record<string, unknown>>
    }

    if (Array.isArray(parsed.stocks)) {
      return {
        date: parsed.date ?? '',
        marketIndex: String(parsed.marketIndex ?? ''),
        stocks: parsed.stocks.map((stock) => ({
          id: String(stock.id ?? ''),
          name: String(stock.name ?? ''),
          englishName: String(stock.englishName ?? stock.english_name ?? ''),
          code: String(stock.code ?? ''),
          shares: String(stock.shares ?? ''),
          costBasis: String(stock.costBasis ?? stock.cost_basis ?? ''),
          currentPrice: String(stock.currentPrice ?? stock.current_price ?? '')
        }))
      }
    }
  } catch {
    // Fall through to line parser.
  }

  const lines = trimmed
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  let date = ''
  let marketIndex = ''
  const stocks: PortfolioDraftStock[] = []

  for (const line of lines) {
    const [rawKey, rawValue] = splitLine(line)
    const key = rawKey.toLowerCase()
    const value = rawValue.trim()

    if (['date', '日期'].includes(key)) {
      date = value
      continue
    }

    if (['marketindex', 'market_index', '上证指数', '指数', 'market'].includes(key)) {
      marketIndex = value
      continue
    }

    if (['stock', '股票'].includes(key)) {
      const parts = value.split(/[|,，]/).map((item) => item.trim())
      stocks.push({
        id: '',
        name: parts[0] ?? '',
        englishName: parts[1] ?? '',
        code: parts[2] ?? '',
        shares: parts[3] ?? '',
        costBasis: parts[4] ?? '',
        currentPrice: parts[5] ?? ''
      })
    }
  }

  if (!stocks.length) {
    throw new Error('没有识别到股票内容，请检查格式。')
  }

  return { date, marketIndex, stocks }
}

function splitLine(line: string) {
  const separatorIndex = line.includes('=') ? line.indexOf('=') : line.indexOf(':')

  if (separatorIndex === -1) {
    return ['', '']
  }

  return [
    line.slice(0, separatorIndex).trim(),
    line.slice(separatorIndex + 1).trim()
  ]
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10)
}

function mergeDraftStocks(current: PortfolioDraftStock[], incoming: PortfolioDraftStock[]) {
  const merged = [...current]

  for (const item of incoming) {
    const index = merged.findIndex(
      (stock) =>
        (item.name && stock.name === item.name) ||
        (item.code && stock.code === item.code)
    )

    if (index === -1) {
      merged.push(item)
      continue
    }

    merged[index] = {
      ...merged[index],
      ...item,
      id: merged[index].id || item.id
    }
  }

  return merged
}
