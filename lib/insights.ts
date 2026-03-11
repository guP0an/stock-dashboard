import { getHolding, getLatestRecord, getPreviousRecord, PortfolioData } from './portfolio'

export interface DailyBrief {
  title: string
  summary: string
  reflection: string
  outlook: string
}

const SUMMARY_OPENERS = [
  '今日账户呈现出偏防守的一天，组合波动不大，但盈亏结构已经给出明确提示。',
  '今天的组合表现更像一次压力测试，结果不算严重，却足够提醒仓位问题。',
  '从收盘结果看，今天不是趋势反转日，而是一次需要认真复盘的普通亏损日。',
  '今天的账面变化不大，但细看结构，会发现亏损来源其实非常集中。'
]

const REFLECTION_OPENERS = [
  '真正需要反思的，不只是亏了多少钱，而是亏损是如何形成的。',
  '今天最值得复盘的点，不在结果本身，而在亏损路径已经暴露得很清楚。',
  '如果把今天当作一个样本，问题并不在市场噪音，而在持仓结构的脆弱性。',
  '这次回撤更像一次提醒，提示组合里哪些位置并没有给出足够安全边际。'
]

const OUTLOOK_OPENERS = [
  '明日预判上，更适合先看确认信号，而不是急着扩大判断。',
  '对于明天，重点不是预测涨跌幅，而是确认资金是否愿意继续给出延续。',
  '明日观察重点应该放在强弱切换上，而不是只盯着单个价格点位。',
  '到了明天，更值得关注的是市场是否继续验证今天的结构分化。'
]

function createSeed(date: string) {
  return Number(date.replaceAll('-', '')) || 0
}

function pick<T>(items: T[], seed: number, offset = 0) {
  return items[(seed + offset) % items.length]
}

function formatSignedCurrency(value: number) {
  return `${value > 0 ? '+' : value < 0 ? '-' : ''}¥${Math.abs(value).toFixed(2)}`
}

export function buildDailyBrief(data: PortfolioData): DailyBrief | null {
  const latest = getLatestRecord(data)
  const previous = getPreviousRecord(data)

  if (!latest) return null

  const seed = createSeed(latest.date)
  const marketChangePct = previous
    ? ((latest.market_index / previous.market_index - 1) * 100)
    : 0

  const holdings = [
    ...data.stocks.map((stock) => {
      const latestHolding = getHolding(latest, stock.id)
      const previousHolding = getHolding(previous, stock.id)

      return {
        name: stock.name,
        change: latestHolding && previousHolding ? latestHolding.value - previousHolding.value : 0,
        pricePct: latestHolding && previousHolding && previousHolding.price
          ? ((latestHolding.price / previousHolding.price) - 1) * 100
          : 0
      }
    })
  ].sort((a, b) => a.change - b.change)

  const weakest = holdings[0] ?? { name: '当前持仓', change: 0, pricePct: 0 }
  const strongest = holdings[holdings.length - 1] ?? weakest

  const summary = [
    pick(SUMMARY_OPENERS, seed),
    latest.daily_change < 0
      ? `账户当日变动为${formatSignedCurrency(latest.daily_change)}，其中拖累最明显的是${weakest.name}，单日影响约${formatSignedCurrency(weakest.change)}。`
      : `账户当日变动为${formatSignedCurrency(latest.daily_change)}，主要支撑来自${strongest.name}，单日贡献约${formatSignedCurrency(strongest.change)}。`,
    `上证指数当日变化${marketChangePct > 0 ? '+' : ''}${marketChangePct.toFixed(2)}%，组合与大盘的节奏并不完全同步。`
  ].join('')

  const reflection = latest.daily_change < 0
    ? [
        pick(REFLECTION_OPENERS, seed, 1),
        marketChangePct >= 0
          ? `今天大盘并没有明显走弱，但账户仍然亏损，说明问题更多来自个股选择和仓位集中，而不是市场整体环境。`
          : `今天大盘本身承压，组合回撤有环境因素，但${weakest.name}跌幅更深，说明个股波动放大了损失。`,
        `${weakest.name}当日价格变动${weakest.pricePct > 0 ? '+' : ''}${weakest.pricePct.toFixed(2)}%，意味着当前组合对单一持仓的敏感度偏高，防守缓冲仍然不足。`
      ].join('')
    : [
        pick(REFLECTION_OPENERS, seed, 2),
        `虽然今天不是亏损日，但${weakest.name}依旧是相对弱项，说明组合内部仍存在分化，不能只看总账户颜色。`,
        `如果后续市场回落，当前这种强弱不均衡的结构仍可能把浮盈重新吐回去。`
      ].join('')

  const outlook = [
    pick(OUTLOOK_OPENERS, seed, 2),
    marketChangePct > 0 && latest.daily_change < 0
      ? `如果明天指数继续偏强，组合更需要观察${weakest.name}能否止跌修复；若依旧跟不上，大概率还会继续拖累净值。`
      : marketChangePct < 0 && latest.daily_change < 0
        ? `如果明天市场继续偏弱，组合应优先关注回撤控制；若大盘企稳，则先看${weakest.name}能否缩小跌幅。`
        : `如果明天市场延续当前节奏，组合有机会保持平稳，但真正决定体验的仍是弱势持仓能否跟上。`,
    `整体上更适合采取“先验证、再加判断”的思路，结论仅供复盘参考，不宜替代交易纪律。`
  ].join('')

  return {
    title: `每日复盘 ${latest.date}`,
    summary,
    reflection,
    outlook
  }
}
