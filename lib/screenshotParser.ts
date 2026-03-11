import { PortfolioDraftStock } from '@/lib/portfolio'

interface ParsedSnapshot {
  stocks: PortfolioDraftStock[]
  totals?: {
    totalAssets?: string
    floatingPL?: string
    dailyReferencePL?: string
    marketValue?: string
  }
}

function normalizeText(text: string) {
  return text
    .replace(/\r/g, '\n')
    .replace(/[：]/g, ':')
    .replace(/[，]/g, ',')
    .replace(/[｜]/g, '|')
    .replace(/[−–—]/g, '-')
    .replace(/[^\S\n]+/g, ' ')
}

function extractStockBlocks(text: string) {
  const blockRegex =
    /([A-Za-z\u4e00-\u9fa5]{2,16})\s+(\d+\.\d{2})\s+([+-]?\d+\.\d{2})\s+([+-]?\d+\.\d{2})%\s+(\d+)\s+(\d+\.\d{4})\s+(\d+)\s+(\d+\.\d{4})/g

  const matches = [...text.matchAll(blockRegex)]

  return matches
    .map((match) => ({
      name: match[1],
      marketValue: match[2],
      floatingPL: match[3],
      shares: match[5] || match[7],
      costBasis: match[6],
      currentPrice: match[8]
    }))
    .filter((item) => /[\u4e00-\u9fa5]/.test(item.name))
}

function extractTotals(text: string) {
  return {
    totalAssets: text.match(/资产\s*(\d+\.\d{2})/)?.[1],
    floatingPL: text.match(/浮动盈亏\s*([+-]?\d+\.\d{2})/)?.[1],
    dailyReferencePL: text.match(/当日参考盈亏\s*([+-]?\d+\.\d{2})/)?.[1],
    marketValue: text.match(/总市值\s*(\d+\.\d{2})/)?.[1]
  }
}

export function parsePortfolioScreenshotText(
  rawText: string,
  existingStocks: PortfolioDraftStock[]
): ParsedSnapshot {
  const text = normalizeText(rawText)
  const blocks = extractStockBlocks(text)

  if (!blocks.length) {
    throw new Error('暂时没有从截图里识别到股票卡片，请换一张更清晰的截图再试。')
  }

  const stocks = blocks.map((block) => {
    const existing = existingStocks.find(
      (item) => item.name === block.name || item.code === block.name
    )

    return {
      id: existing?.id ?? '',
      name: block.name,
      englishName: existing?.englishName ?? '',
      code: existing?.code ?? '',
      shares: block.shares || existing?.shares || '',
      costBasis: block.costBasis || existing?.costBasis || '',
      currentPrice: trimTrailingZeros(block.currentPrice || existing?.currentPrice || '')
    }
  })

  return {
    stocks,
    totals: extractTotals(text)
  }
}

function trimTrailingZeros(value: string) {
  const numeric = Number(value)

  if (!Number.isFinite(numeric)) {
    return value
  }

  return String(numeric)
}
