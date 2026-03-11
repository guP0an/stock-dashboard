'use client'

import { PortfolioDraftStock } from '@/lib/portfolio'

interface PortfolioInputPanelProps {
  date: string
  marketIndex: string
  stocks: PortfolioDraftStock[]
  pasteText: string
  statusMessage: string | null
  isOcrLoading: boolean
  recognizedSummary: string | null
  onDateChange: (value: string) => void
  onMarketIndexChange: (value: string) => void
  onStockChange: (index: number, field: keyof PortfolioDraftStock, value: string) => void
  onAddStock: () => void
  onRemoveStock: (index: number) => void
  onPasteTextChange: (value: string) => void
  onApplyPaste: () => void
  onUploadImages: (files: FileList | null) => void
  onSave: () => void
  onReset: () => void
}

export function PortfolioInputPanel({
  date,
  marketIndex,
  stocks,
  pasteText,
  statusMessage,
  isOcrLoading,
  recognizedSummary,
  onDateChange,
  onMarketIndexChange,
  onStockChange,
  onAddStock,
  onRemoveStock,
  onPasteTextChange,
  onApplyPaste,
  onUploadImages,
  onSave,
  onReset
}: PortfolioInputPanelProps) {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-[var(--text-muted)]">
          Portfolio Input
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-primary)]">
          输入你的股票信息
        </h2>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-white/84 p-6 shadow-[0_20px_54px_rgba(22,33,52,0.07)]">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="日期 Date">
              <input
                value={date}
                onChange={(event) => onDateChange(event.target.value)}
                type="date"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="上证指数 Market Index">
              <input
                value={marketIndex}
                onChange={(event) => onMarketIndexChange(event.target.value)}
                type="number"
                step="0.01"
                className={INPUT_CLASS}
                placeholder="4133.43"
              />
            </Field>
          </div>

          <div className="mt-6 space-y-4">
            {stocks.map((stock, index) => (
              <div
                key={stock.id || `draft-${index}`}
                className="rounded-[1.5rem] border border-[var(--surface-border)] bg-[var(--surface-muted)] p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="text-sm font-medium text-[var(--text-primary)]">
                    股票 {index + 1}
                  </div>
                  {stocks.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => onRemoveStock(index)}
                      className="text-sm text-[var(--negative)]"
                    >
                      删除
                    </button>
                  ) : null}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="股票名称 Name">
                    <input
                      value={stock.name}
                      onChange={(event) => onStockChange(index, 'name', event.target.value)}
                      className={INPUT_CLASS}
                      placeholder="贵州茅台"
                    />
                  </Field>
                  <Field label="英文名 English Name">
                    <input
                      value={stock.englishName}
                      onChange={(event) => onStockChange(index, 'englishName', event.target.value)}
                      className={INPUT_CLASS}
                      placeholder="Kweichow Moutai"
                    />
                  </Field>
                  <Field label="代码 Code">
                    <input
                      value={stock.code}
                      onChange={(event) => onStockChange(index, 'code', event.target.value)}
                      className={INPUT_CLASS}
                      placeholder="600519"
                    />
                  </Field>
                  <Field label="持股数 Shares">
                    <input
                      value={stock.shares}
                      onChange={(event) => onStockChange(index, 'shares', event.target.value)}
                      type="number"
                      step="1"
                      className={INPUT_CLASS}
                      placeholder="100"
                    />
                  </Field>
                  <Field label="成本价 Cost Basis">
                    <input
                      value={stock.costBasis}
                      onChange={(event) => onStockChange(index, 'costBasis', event.target.value)}
                      type="number"
                      step="0.0001"
                      className={INPUT_CLASS}
                      placeholder="123.4567"
                    />
                  </Field>
                  <Field label="当前价 Current Price">
                    <input
                      value={stock.currentPrice}
                      onChange={(event) => onStockChange(index, 'currentPrice', event.target.value)}
                      type="number"
                      step="0.0001"
                      className={INPUT_CLASS}
                      placeholder="128.8800"
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onAddStock}
              className={SECONDARY_BUTTON_CLASS}
            >
              新增股票
            </button>
            <button
              type="button"
              onClick={onSave}
              className={PRIMARY_BUTTON_CLASS}
            >
              保存到本地并更新仪表盘
            </button>
            <button
              type="button"
              onClick={onReset}
              className={SECONDARY_BUTTON_CLASS}
            >
              恢复默认数据
            </button>
          </div>

          {statusMessage ? (
            <div className="mt-4 text-sm text-[var(--text-secondary)]">
              {statusMessage}
            </div>
          ) : null}
        </div>

        <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-[var(--surface-muted)] p-6 shadow-[0_20px_54px_rgba(22,33,52,0.05)]">
          <div className="mb-6 rounded-[1.5rem] border border-dashed border-[var(--surface-border)] bg-white/65 p-5">
            <div className="mb-2 text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
              Screenshot OCR
            </div>
            <p className="mb-4 text-sm leading-7 text-[var(--text-secondary)]">
              直接上传券商持仓截图，系统会自动识别股票名称、持股数、成本价和当前价，并填入表单。
            </p>

            <label className="block">
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(event) => onUploadImages(event.target.files)}
              />
              <span className="inline-flex cursor-pointer rounded-full border border-[var(--surface-border)] bg-white px-5 py-3 text-sm text-[var(--text-primary)] transition hover:bg-[var(--accent-soft)]">
                {isOcrLoading ? '识别中，请稍候...' : '上传截图自动识别并填表'}
              </span>
            </label>

            {recognizedSummary ? (
              <div className="mt-4 text-sm text-[var(--text-secondary)]">
                {recognizedSummary}
              </div>
            ) : null}
          </div>

          <div className="mb-4 text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
            Paste Import
          </div>
          <p className="mb-4 text-sm leading-7 text-[var(--text-secondary)]">
            支持粘贴 JSON，或使用下面这种简单文本格式：
            <br />
            <code className="text-xs">
              date=2026-03-11
              <br />
              marketIndex=4133.43
              <br />
              stock=贵州茅台|Kweichow Moutai|600519|100|1450.50|1478.00
            </code>
          </p>

          <textarea
            value={pasteText}
            onChange={(event) => onPasteTextChange(event.target.value)}
            className="min-h-[280px] w-full rounded-2xl border border-[var(--surface-border)] bg-white/80 px-4 py-3 text-sm leading-7 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
            placeholder="把你的持仓文本粘贴到这里..."
          />

          <button
            type="button"
            onClick={onApplyPaste}
            className="mt-4 w-full rounded-full border border-[var(--surface-border)] bg-white px-5 py-3 text-sm text-[var(--text-primary)] transition hover:bg-[var(--accent-soft)]"
          >
            解析文本并填充表单
          </button>
        </div>
      </div>
    </section>
  )
}

function Field({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="space-y-2">
      <div className="text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">
        {label}
      </div>
      {children}
    </label>
  )
}

const INPUT_CLASS =
  'w-full rounded-2xl border border-[var(--surface-border)] bg-white/80 px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]'

const PRIMARY_BUTTON_CLASS =
  'rounded-full bg-[var(--text-primary)] px-5 py-3 text-sm text-white transition hover:opacity-92'

const SECONDARY_BUTTON_CLASS =
  'rounded-full border border-[var(--surface-border)] bg-white px-5 py-3 text-sm text-[var(--text-primary)] transition hover:bg-[var(--accent-soft)]'
