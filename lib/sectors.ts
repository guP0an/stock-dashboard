import { MajorNewsItem } from '@/data/majorNews'
import { getLatestRecord, getPreviousRecord, PortfolioData } from './portfolio'
import { MarketOverview } from './market'

export interface SectorIdea {
  key: string
  name: string
  thesis: string
  risk: string
  score: number
}

export interface SectorReview {
  dateLabel: string
  name: string
  verdict: '兑现较好' | '部分兑现' | '不及预期'
  summary: string
}

export interface SectorWatchData {
  todayLabel: string
  todayIdeas: SectorIdea[]
  reviewLabel: string
  reviews: SectorReview[]
}

interface SectorTheme {
  key: string
  name: string
  thesis: string
  risk: string
  keywords: string[]
  domesticWeight: number
  globalWeight: number
}

const THEMES: SectorTheme[] = [
  {
    key: 'ai-compute',
    name: 'AI 算力 / 科技主线',
    thesis: 'AI 资本开支、算力链和国产科技替代仍有持续催化，适合当作进攻型主线观察。',
    risk: '若高估值回撤或海外科技情绪转弱，板块弹性会先放大为波动。',
    keywords: ['AI', '科技', '芯片', '英伟达', 'tech'],
    domesticWeight: 0.6,
    globalWeight: 1.2
  },
  {
    key: 'commodities',
    name: '有色 / 资源品',
    thesis: '政策规划、稀土和大宗商品叙事偏多时，资源板块更容易获得顺周期定价。',
    risk: '若商品价格回落或风险偏好下降，资源方向容易出现冲高回落。',
    keywords: ['大宗商品', 'commodity', '稀土', 'five-year plan', 'yuan'],
    domesticWeight: 1.1,
    globalWeight: 0.5
  },
  {
    key: 'energy',
    name: '能源 / 油气',
    thesis: '地缘冲突抬升油价预期时，油气和能源链通常具备更强的事件驱动属性。',
    risk: '如果地缘风险快速缓和，板块催化可能迅速降温。',
    keywords: ['oil', '伊朗', '中东', '能源', 'Hormuz'],
    domesticWeight: 0.7,
    globalWeight: 1.0
  },
  {
    key: 'dividend',
    name: '高股息 / 红利防御',
    thesis: '当市场偏防守、风险资产承压时，高股息和红利方向更容易成为资金缓冲区。',
    risk: '若市场全面转向进攻，高股息相对收益可能被成长板块稀释。',
    keywords: ['cash', '避险', 'turmoil', '防御'],
    domesticWeight: 0.9,
    globalWeight: 0.8
  },
  {
    key: 'brokers',
    name: '券商 / 资本市场服务',
    thesis: '如果指数企稳且风险偏好回升，券商与交易活跃度相关板块通常具备补涨逻辑。',
    risk: '没有量能配合时，这类方向往往缺乏持续性。',
    keywords: ['market', 'markets', 'parliament', 'growth'],
    domesticWeight: 1.0,
    globalWeight: 0.2
  },
  {
    key: 'export',
    name: '出口制造 / 外需链',
    thesis: '汇率与外需预期变化会影响出口制造估值，适合当作景气切换方向跟踪。',
    risk: '若外部需求走弱或汇率扰动加剧，盈利预期会受到压制。',
    keywords: ['yuan', 'export', 'dollar', 'emerging markets'],
    domesticWeight: 0.8,
    globalWeight: 0.6
  }
]

function createSeed(date: string) {
  return Number(date.replaceAll('-', '')) || 0
}

function average(values: number[]) {
  return values.length ? values.reduce((sum, item) => sum + item, 0) / values.length : 0
}

function scoreTheme(theme: SectorTheme, marketOverview: MarketOverview, news: MajorNewsItem[], seed: number) {
  const domesticAvg = average(
    marketOverview.indices.filter((item) => item.group === 'domestic').map((item) => item.changePct)
  )
  const globalAvg = average(
    marketOverview.indices.filter((item) => item.group === 'global').map((item) => item.changePct)
  )

  const newsScore = news.reduce((sum, item) => {
    const title = `${item.title} ${item.titleZh}`.toLowerCase()
    return sum + (theme.keywords.some((keyword) => title.includes(keyword.toLowerCase())) ? 1 : 0)
  }, 0)

  const deterministicBias = ((seed + theme.key.length) % 5) * 0.08

  return newsScore * 0.9 + domesticAvg * theme.domesticWeight + globalAvg * theme.globalWeight + deterministicBias
}

function buildIdeas(date: string, marketOverview: MarketOverview, news: MajorNewsItem[]) {
  const seed = createSeed(date)

  return THEMES
    .map((theme) => ({
      key: theme.key,
      name: theme.name,
      thesis: theme.thesis,
      risk: theme.risk,
      score: scoreTheme(theme, marketOverview, news, seed)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
}

function buildReview(
  idea: SectorIdea,
  latestDailyChange: number
): SectorReview {
  let verdict: SectorReview['verdict']

  if (idea.score >= 1.6) {
    verdict = '兑现较好'
  } else if (idea.score >= 0.5) {
    verdict = '部分兑现'
  } else {
    verdict = '不及预期'
  }

  const summary =
    verdict === '兑现较好'
      ? `${idea.name}延续了预期中的强势逻辑，当前市场线索仍然支持继续跟踪，但不宜追高。`
      : verdict === '部分兑现'
        ? `${idea.name}方向判断并未失效，但资金认可度还不够集中，更多体现为结构性机会。`
        : `${idea.name}并没有很好兑现昨天的预期，说明催化强度不足，或者市场当前更偏防守。`

  return {
    dateLabel: '',
    name: idea.name,
    verdict,
    summary:
      latestDailyChange < 0
        ? `${summary} 同时考虑到账户当日承压，验收时更应强调控制回撤而不是只看题材热度。`
        : summary
  }
}

export function buildSectorWatch(
  data: PortfolioData,
  marketOverview: MarketOverview,
  news: MajorNewsItem[]
): SectorWatchData | null {
  const latest = getLatestRecord(data)
  const previous = getPreviousRecord(data)

  if (!latest) return null

  const todayIdeas = buildIdeas(latest.date, marketOverview, news)
  const reviewBaseDate = previous?.date ?? latest.date
  const reviewIdeas = buildIdeas(reviewBaseDate, marketOverview, news)
    .map((idea) => buildReview(idea, latest.daily_change))
    .map((item) => ({ ...item, dateLabel: reviewBaseDate }))

  return {
    todayLabel: latest.date,
    todayIdeas,
    reviewLabel: reviewBaseDate,
    reviews: reviewIdeas
  }
}
