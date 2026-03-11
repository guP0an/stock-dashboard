import fs from 'fs'
import path from 'path'
import { normalizePortfolioData, PortfolioData } from './portfolio'

export async function getPortfolioData(): Promise<PortfolioData> {
  const filePath = path.join(process.cwd(), 'data', 'portfolio.json')
  const fileContents = fs.readFileSync(filePath, 'utf8')
  return normalizePortfolioData(JSON.parse(fileContents))
}
